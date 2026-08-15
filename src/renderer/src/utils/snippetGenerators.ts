/**
 * Multi-language Code Snippet Generators for Launchpad Icon Studio API
 */

export function generateCurlSnippet(
  method: string,
  url: string,
  body?: string
): string {
  const cleanUrl = url.startsWith('http') ? url : `http://localhost:8999${url}`;
  if (method.toUpperCase() === 'GET' || !body || body.trim() === '{}') {
    return `curl -X ${method.toUpperCase()} "${cleanUrl}" \\
  -H "Accept: application/json"`;
  }

  return `curl -X ${method.toUpperCase()} "${cleanUrl}" \\
  -H "Content-Type: application/json" \\
  -H "Accept: application/json" \\
  -d '${body.replace(/'/g, "'\\''")}'`;
}

export function generateJsSnippet(
  method: string,
  url: string,
  body?: string
): string {
  const isGet = method.toUpperCase() === 'GET';
  const cleanUrl = url.startsWith('http') ? url : `http://localhost:8999${url}`;

  if (isGet || !body || body.trim() === '{}') {
    return `const response = await fetch("${cleanUrl}", {
  method: "${method.toUpperCase()}",
  headers: { "Accept": "application/json" }
});
const data = await response.json();
console.log(data);`;
  }

  return `const response = await fetch("${cleanUrl}", {
  method: "${method.toUpperCase()}",
  headers: {
    "Content-Type": "application/json",
    "Accept": "application/json"
  },
  body: JSON.stringify(${body.trim()})
});
const data = await response.json();
console.log(data);`;
}

export function generatePythonSnippet(
  method: string,
  url: string,
  body?: string
): string {
  const isGet = method.toUpperCase() === 'GET';
  const cleanUrl = url.startsWith('http') ? url : `http://localhost:8999${url}`;

  if (isGet || !body || body.trim() === '{}') {
    return `import requests

resp = requests.${method.toLowerCase()}("${cleanUrl}")
print(resp.json())`;
  }

  return `import requests

payload = ${body.trim()}

resp = requests.${method.toLowerCase()}(
    "${cleanUrl}",
    json=payload,
    headers={"Accept": "application/json"}
)
print(resp.json())`;
}

export function generateSwiftSnippet(
  method: string,
  url: string,
  body?: string
): string {
  const isGet = method.toUpperCase() === 'GET';
  const cleanUrl = url.startsWith('http') ? url : `http://localhost:8999${url}`;

  if (isGet || !body || body.trim() === '{}') {
    return `import Foundation

guard let url = URL(string: "${cleanUrl}") else { return }
var request = URLRequest(url: url)
request.httpMethod = "${method.toUpperCase()}"
request.setValue("application/json", forHTTPHeaderField: "Accept")

let (data, _) = try await URLSession.shared.data(for: request)
if let json = try? JSONSerialization.jsonObject(with: data) {
    print(json)
}`;
  }

  return `import Foundation

guard let url = URL(string: "${cleanUrl}") else { return }
var request = URLRequest(url: url)
request.httpMethod = "${method.toUpperCase()}"
request.setValue("application/json", forHTTPHeaderField: "Content-Type")
request.setValue("application/json", forHTTPHeaderField: "Accept")
request.httpBody = """
${body.trim()}
""".data(using: .utf8)

let (data, _) = try await URLSession.shared.data(for: request)
if let json = try? JSONSerialization.jsonObject(with: data) {
    print(json)
}`;
}
