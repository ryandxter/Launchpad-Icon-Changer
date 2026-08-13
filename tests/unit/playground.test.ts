import { describe, it, expect } from 'vitest';
import {
  generateCurlSnippet,
  generateJsSnippet,
  generatePythonSnippet,
  generateSwiftSnippet,
} from '@/utils/snippetGenerators';

describe('Snippet Generators', () => {
  it('should generate valid cURL snippet for GET', () => {
    const curl = generateCurlSnippet('GET', '/api/apps');
    expect(curl).toContain('curl -X GET "http://localhost:8999/api/apps"');
    expect(curl).toContain('Accept: application/json');
  });

  it('should generate valid cURL snippet for POST with body', () => {
    const curl = generateCurlSnippet('POST', '/api/inject', '{"app_name":"Safari"}');
    expect(curl).toContain('curl -X POST "http://localhost:8999/api/inject"');
    expect(curl).toContain('Content-Type: application/json');
    expect(curl).toContain('-d \'{"app_name":"Safari"}\'');
  });

  it('should generate valid JavaScript fetch snippet for GET and POST', () => {
    const jsGet = generateJsSnippet('GET', '/api/apps');
    expect(jsGet).toContain('fetch("http://localhost:8999/api/apps"');
    expect(jsGet).toContain('method: "GET"');

    const jsPost = generateJsSnippet('POST', '/api/inject', '{"app_name":"Safari"}');
    expect(jsPost).toContain('body: JSON.stringify({"app_name":"Safari"})');
  });

  it('should generate valid Python requests snippet', () => {
    const pyGet = generatePythonSnippet('GET', '/api/apps');
    expect(pyGet).toContain('resp = requests.get("http://localhost:8999/api/apps")');

    const pyPost = generatePythonSnippet('POST', '/api/inject', '{"app_name":"Safari"}');
    expect(pyPost).toContain('resp = requests.post(');
    expect(pyPost).toContain('json=payload');
  });

  it('should generate valid Swift URLSession snippet', () => {
    const swiftGet = generateSwiftSnippet('GET', '/api/apps');
    expect(swiftGet).toContain('URLRequest(url: url)');
    expect(swiftGet).toContain('request.httpMethod = "GET"');

    const swiftPost = generateSwiftSnippet('POST', '/api/inject', '{"app_name":"Safari"}');
    expect(swiftPost).toContain('request.httpMethod = "POST"');
    expect(swiftPost).toContain('request.httpBody');
  });
});
