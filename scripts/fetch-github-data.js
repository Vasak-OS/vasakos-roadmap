import fs from 'node:fs/promises';
import path from 'node:path';

// Environment variables
const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const PROJECT_IDS = process.env.PROJECT_IDS ? process.env.PROJECT_IDS.split(',').map(id => id.trim()) : [];

if (!GITHUB_TOKEN) {
  console.error("Error: GITHUB_TOKEN environment variable is missing.");
  process.exit(1);
}

if (PROJECT_IDS.length === 0) {
  console.warn("Warning: PROJECT_IDS environment variable is empty. No projects will be fetched.");
}

const GRAPHQL_ENDPOINT = 'https://api.github.com/graphql';

const queryProjectByNodeId = `
  query getProjectData($projectId: ID!) {
    node(id: $projectId) {
      ...ProjectDetails
    }
  }
`;

const queryProjectByOrgAndNumber = `
  query getProjectByOrg($login: String!, $number: Int!) {
    organization(login: $login) {
      projectV2(number: $number) {
        ...ProjectDetails
      }
    }
    user(login: $login) {
      projectV2(number: $number) {
        ...ProjectDetails
      }
    }
  }
`;

const projectDetailsFragment = `
  fragment ProjectDetails on ProjectV2 {
    id
    title
    shortDescription
    items(first: 100) {
      nodes {
        id
        content {
          ... on Issue {
            id
            title
            number
            url
            state
            bodyText
            bodyHTML
            createdAt
            updatedAt
            closedAt
            comments { totalCount }
            reactionGroups { content users { totalCount } }
            author { login avatarUrl url }
            repository { name url nameWithOwner }
            milestone { title dueOn url }
            assignees(first: 10) {
              nodes { login avatarUrl url }
            }
            labels(first: 20) {
              nodes { name color }
            }
            timelineItems(first: 20) {
              nodes {
                __typename
                ... on CrossReferencedEvent {
                  source {
                    __typename
                    ... on Issue {
                      id
                      title
                      number
                      url
                      state
                    }
                    ... on PullRequest {
                      id
                      title
                      number
                      url
                      state
                    }
                  }
                }
              }
            }
          }
          ... on PullRequest {
            id
            title
            number
            url
            state
            bodyText
            bodyHTML
            createdAt
            updatedAt
            closedAt
            mergedAt
            publishedAt
            isDraft
            merged
            mergeable
            mergeStateStatus
            additions
            deletions
            changedFiles
            reviewDecision
            reviews(first: 20) { totalCount }
            comments { totalCount }
            reactionGroups { content users { totalCount } }
            author { login avatarUrl url }
            repository { name url nameWithOwner }
            milestone { title dueOn url }
            assignees(first: 10) {
              nodes { login avatarUrl url }
            }
            labels(first: 20) {
              nodes { name color }
            }
            closingIssuesReferences(first: 20) {
              nodes {
                id
                title
                number
                url
                state
              }
            }
            timelineItems(first: 20) {
              nodes {
                __typename
                ... on CrossReferencedEvent {
                  source {
                    __typename
                    ... on Issue {
                      id
                      title
                      number
                      url
                      state
                    }
                    ... on PullRequest {
                      id
                      title
                      number
                      url
                      state
                    }
                  }
                }
              }
            }
          }
        }
        fieldValues(first: 10) {
          nodes {
            __typename
            ... on ProjectV2ItemFieldSingleSelectValue {
              name
              field {
                ... on ProjectV2SingleSelectField { name }
              }
            }
            ... on ProjectV2ItemFieldTextValue {
              text
              field {
                ... on ProjectV2FieldCommon { name }
              }
            }
            ... on ProjectV2ItemFieldDateValue {
              date
              field {
                ... on ProjectV2FieldCommon { name }
              }
            }
            ... on ProjectV2ItemFieldNumberValue {
              number
              field {
                ... on ProjectV2FieldCommon { name }
              }
            }
            ... on ProjectV2ItemFieldIterationValue {
              title
              startDate
              duration
              field {
                ... on ProjectV2IterationField { name }
              }
            }
            ... on ProjectV2ItemFieldLabelValue {
              labels(first: 20) {
                nodes { name color }
              }
              field {
                ... on ProjectV2FieldCommon { name }
              }
            }
            ... on ProjectV2ItemFieldMilestoneValue {
              milestone {
                title
                dueOn
                url
              }
              field {
                ... on ProjectV2FieldCommon { name }
              }
            }
            ... on ProjectV2ItemFieldReviewerValue {
              reviewers(first: 10) {
                nodes {
                  __typename
                  ... on User {
                    login
                    avatarUrl
                    url
                  }
                }
              }
              field {
                ... on ProjectV2FieldCommon { name }
              }
            }
            ... on ProjectV2ItemFieldRepositoryValue {
              repository {
                name
                url
                nameWithOwner
              }
              field {
                ... on ProjectV2FieldCommon { name }
              }
            }
          }
        }
      }
    }
  }
`;

async function fetchProjectData(projectIdStr) {
  // Check if it's formatted as OWNER/NUMBER (e.g. vasakos/1)
  let query, variables;
  const isOrgNumber = projectIdStr.includes('/');
  
  if (isOrgNumber) {
    const [login, numberStr] = projectIdStr.split('/');
    query = projectDetailsFragment + queryProjectByOrgAndNumber;
    variables = { login, number: parseInt(numberStr, 10) };
  } else {
    query = projectDetailsFragment + queryProjectByNodeId;
    variables = { projectId: projectIdStr };
  }

  const response = await fetch(GRAPHQL_ENDPOINT, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${GITHUB_TOKEN}`,
      'Content-Type': 'application/json',
      'GitHub-Feature-Request': 'ProjectV2'
    },
    body: JSON.stringify({ query, variables })
  });

  const result = await response.json();
  
  if (isOrgNumber) {
    // GraphQL will return NOT_FOUND error for whichever one (user or org) doesn't exist.
    // We should only throw if BOTH return null or there's some other structural error.
    const projectNode = result.data?.organization?.projectV2 || result.data?.user?.projectV2;
    if (!projectNode) {
      if (result.errors) {
        throw new Error(`GraphQL API error: ${JSON.stringify(result.errors)}`);
      }
      throw new Error(`No se pudo encontrar el projectV2 número ${variables.number} para el usuario/organización "${variables.login}". Verifica que el número del proyecto y el token sean correctos.`);
    }
    return projectNode;
  }

  if (result.errors) {
    // Check if it's a NOT_FOUND error for a global node ID
    if (result.errors.some(e => e.type === 'NOT_FOUND')) {
      throw new Error(`El ID "${projectIdStr}" no parece ser un Node ID global válido de GitHub Projects.\nSi estás intentando usar el número del proyecto, ingresa el formato: DUEÑO/NUMERO (ejemplo: "vasakos/1" o "tu-usuario/1") en tu variable PROJECT_IDS.\nGraphQL Error: ${JSON.stringify(result.errors[0].message)}`);
    }
    throw new Error(`GraphQL API error: ${JSON.stringify(result.errors)}`);
  }

  return result.data.node;
}

async function main() {
  console.log("Fetching GitHub Projects Data...");
  const data = {
    updatedAt: new Date().toISOString(),
    projects: []
  };

  try {
    for (const projectId of PROJECT_IDS) {
      console.log(`Fetching project: ${projectId}`);
      const projectNode = await fetchProjectData(projectId);
      
      if (!projectNode) {
        console.warn(`Could not find project: ${projectId}`);
        continue;
      }

      const items = (projectNode.items?.nodes || []).map(itemNode => {
        const content = itemNode.content;
        if (!content || Object.keys(content).length === 0) return null; // drafted issues without content

        const fieldValues = (itemNode.fieldValues?.nodes || []).map(field => {
          const fieldName = field.field?.name || 'Unknown';
          if (field.__typename === 'ProjectV2ItemFieldSingleSelectValue') {
            return { type: 'singleSelect', fieldName, name: field.name };
          }
          if (field.__typename === 'ProjectV2ItemFieldTextValue') {
            return { type: 'text', fieldName, text: field.text };
          }
          if (field.__typename === 'ProjectV2ItemFieldDateValue') {
            return { type: 'date', fieldName, date: field.date };
          }
          if (field.__typename === 'ProjectV2ItemFieldNumberValue') {
            return { type: 'number', fieldName, number: field.number };
          }
          if (field.__typename === 'ProjectV2ItemFieldIterationValue') {
            return {
              type: 'iteration',
              fieldName,
              title: field.title,
              startDate: field.startDate,
              duration: field.duration
            };
          }
          if (field.__typename === 'ProjectV2ItemFieldLabelValue') {
            return {
              type: 'labels',
              fieldName,
              labels: (field.labels?.nodes || []).map(l => ({ name: l.name, color: l.color }))
            };
          }
          if (field.__typename === 'ProjectV2ItemFieldMilestoneValue') {
            return {
              type: 'milestone',
              fieldName,
              milestone: field.milestone ? { title: field.milestone.title, dueOn: field.milestone.dueOn, url: field.milestone.url } : null
            };
          }
          if (field.__typename === 'ProjectV2ItemFieldReviewerValue') {
            return {
              type: 'reviewers',
              fieldName,
              reviewers: (field.reviewers?.nodes || []).map(r => ({ login: r.login, avatarUrl: r.avatarUrl, url: r.url }))
            };
          }
          if (field.__typename === 'ProjectV2ItemFieldRepositoryValue') {
            return {
              type: 'repository',
              fieldName,
              repository: field.repository ? { name: field.repository.name, url: field.repository.url, nameWithOwner: field.repository.nameWithOwner } : null
            };
          }
          return { type: field.__typename || 'unknown', fieldName };
        });

        const statusField = fieldValues.find(field => field.fieldName === 'Status' && field.type === 'singleSelect');
        const status = statusField ? statusField.name : 'No Status';

        const crossReferencedItems = [];
        for (const timelineItem of content.timelineItems?.nodes || []) {
          if (timelineItem.__typename === 'CrossReferencedEvent' && timelineItem.source) {
            crossReferencedItems.push({
              type: timelineItem.source.__typename,
              id: timelineItem.source.id,
              title: timelineItem.source.title,
              number: timelineItem.source.number,
              url: timelineItem.source.url,
              state: timelineItem.source.state
            });
          }
        }

        const relatedIssues = content.closingIssuesReferences?.nodes || [];

        return {
          id: itemNode.id,
          contentType: content.__typename,
          title: content.title,
          number: content.number,
          url: content.url,
          githubState: content.state,
          stateReason: content.stateReason || null,
          status: status,
          bodyText: content.bodyText || '',
          bodyHTML: content.bodyHTML || '',
          author: content.author ? { login: content.author.login, avatarUrl: content.author.avatarUrl, url: content.author.url } : null,
          repository: content.repository ? { name: content.repository.name, url: content.repository.url, nameWithOwner: content.repository.nameWithOwner } : null,
          milestone: content.milestone ? { title: content.milestone.title, dueOn: content.milestone.dueOn, url: content.milestone.url } : null,
          commentsCount: content.comments?.totalCount || 0,
          reactionGroups: (content.reactionGroups || []).map(r => ({ content: r.content, users: r.users?.totalCount || 0 })),
          isDraft: content.isDraft ?? null,
          merged: content.merged ?? null,
          mergeable: content.mergeable ?? null,
          mergeStateStatus: content.mergeStateStatus || null,
          additions: content.additions ?? null,
          deletions: content.deletions ?? null,
          changedFiles: content.changedFiles ?? null,
          reviewDecision: content.reviewDecision || null,
          reviewsCount: content.reviews?.totalCount || 0,
          createdAt: content.createdAt || null,
          updatedAt: content.updatedAt || null,
          closedAt: content.closedAt || null,
          mergedAt: content.mergedAt || null,
          publishedAt: content.publishedAt || null,
          lastActivityAt:
            content.updatedAt ||
            content.mergedAt ||
            content.closedAt ||
            content.publishedAt ||
            content.createdAt ||
            null,
          assignees: (content.assignees?.nodes || []).map(a => ({
            login: a.login,
            avatarUrl: a.avatarUrl,
            url: a.url || null
          })),
          labels: (content.labels?.nodes || []).map(l => ({
            name: l.name,
            color: l.color
          })),
          fieldValues,
          relatedTickets: crossReferencedItems,
          closingIssuesReferences: relatedIssues.map((issue) => ({
            id: issue.id,
            title: issue.title,
            number: issue.number,
            url: issue.url,
            state: issue.state
          }))
        };
      }).filter(Boolean);

      data.projects.push({
        id: projectNode.id,
        title: projectNode.title,
        description: projectNode.shortDescription || "",
        items: items
      });
    }

    const outputPath = path.resolve(import.meta.dir, '../src/data.json');
    await fs.writeFile(outputPath, JSON.stringify(data, null, 2), 'utf-8');
    console.log(`Successfully generated data.json at ${outputPath}`);
    
  } catch (error) {
    console.error("Failed to fetch data:", error.message);
    process.exit(1);
  }
}

main();
