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
            title
            number
            url
            state
            createdAt
            updatedAt
            closedAt
            assignees(first: 5) {
              nodes { login avatarUrl }
            }
            labels(first: 10) {
              nodes { name color }
            }
          }
          ... on PullRequest {
            title
            number
            url
            state
            createdAt
            updatedAt
            closedAt
            mergedAt
            publishedAt
            assignees(first: 5) {
              nodes { login avatarUrl }
            }
            labels(first: 10) {
              nodes { name color }
            }
          }
        }
        fieldValues(first: 10) {
          nodes {
            ... on ProjectV2ItemFieldSingleSelectValue {
              name
              field {
                ... on ProjectV2SingleSelectField { name }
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

        const statusField = itemNode.fieldValues?.nodes.find(
          field => field.field?.name === "Status"
        );
        const status = statusField ? statusField.name : "No Status";

        return {
          id: itemNode.id,
          title: content.title,
          number: content.number,
          url: content.url,
          githubState: content.state,
          status: status,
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
            avatarUrl: a.avatarUrl
          })),
          labels: (content.labels?.nodes || []).map(l => ({
            name: l.name,
            color: l.color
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
