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

  it('should support dynamic base URL and auth token in snippets', () => {
    const curl = generateCurlSnippet('GET', '/api/apps', undefined, 'http://127.0.0.1:54321', 'test-token-123');
    expect(curl).toContain('curl -X GET "http://127.0.0.1:54321/api/apps"');
    expect(curl).toContain('-H "X-Studio-Token: test-token-123"');

    const js = generateJsSnippet('GET', '/api/apps', undefined, 'http://127.0.0.1:54321', 'test-token-123');
    expect(js).toContain('http://127.0.0.1:54321/api/apps');
    expect(js).toContain('"X-Studio-Token": "test-token-123"');

    const py = generatePythonSnippet('GET', '/api/apps', undefined, 'http://127.0.0.1:54321', 'test-token-123');
    expect(py).toContain('http://127.0.0.1:54321/api/apps');
    expect(py).toContain('"X-Studio-Token": "test-token-123"');

    const swift = generateSwiftSnippet('GET', '/api/apps', undefined, 'http://127.0.0.1:54321', 'test-token-123');
    expect(swift).toContain('http://127.0.0.1:54321/api/apps');
    expect(swift).toContain('request.setValue("test-token-123", forHTTPHeaderField: "X-Studio-Token")');
  });
});
