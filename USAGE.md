# Concert MCP Server - Usage Guide

This guide provides detailed instructions on how to use the Concert MCP Server with Claude Desktop and other MCP clients.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Installation](#installation)
3. [Configuration](#configuration)
4. [Using with Claude Desktop](#using-with-claude-desktop)
5. [Tool Reference](#tool-reference)
6. [Common Workflows](#common-workflows)
7. [Troubleshooting](#troubleshooting)

## Prerequisites

- Node.js 18 or higher
- npm or yarn
- IBM Concert instance with API access
- Concert API key and Instance ID

## Installation

1. Clone or download this repository:
```bash
git clone <repository-url>
cd concert-mcp-server
```

2. Install dependencies:
```bash
npm install
```

3. Build the project:
```bash
npm run build
```

## Configuration

### Environment Variables

Create a `.env` file in the project root (or set environment variables in your MCP client configuration):

```bash
CONCERT_HOST=your-concert-host.example.com
CONCERT_PORT=443
CONCERT_INSTANCE_ID=0000-0000-0000-0000
CONCERT_API_KEY=your-api-key-here
CONCERT_AUTH_TYPE=C_API_KEY
```

### Getting Your Concert Credentials

1. **Concert Host**: The hostname of your Concert instance (e.g., `concert.example.com`)
2. **Concert Port**: Usually `443` for HTTPS (default)
3. **Instance ID**: Found in your Concert instance settings
4. **API Key**: Generate from Concert UI under Settings > API Keys

## Using with Claude Desktop

### Configuration

Edit your Claude Desktop configuration file:

**macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
**Windows**: `%APPDATA%\Claude\claude_desktop_config.json`

Add the Concert MCP server:

```json
{
  "mcpServers": {
    "concert": {
      "command": "node",
      "args": [
        "/absolute/path/to/concert-mcp-server/build/index.js"
      ],
      "env": {
        "CONCERT_HOST": "your-concert-host.example.com",
        "CONCERT_PORT": "443",
        "CONCERT_INSTANCE_ID": "0000-0000-0000-0000",
        "CONCERT_API_KEY": "your-api-key-here",
        "CONCERT_AUTH_TYPE": "C_API_KEY"
      }
    }
  }
}
```

### Restart Claude Desktop

After updating the configuration, restart Claude Desktop for the changes to take effect.

## Tool Reference

### 1. upload_application_sbom

Upload an Application SBOM (ConcertDef SBOM) to Concert.

**Parameters:**
- `file_path` (string, required): Path to the SBOM JSON file

**Example Prompts:**
```
Upload the application SBOM from /path/to/my-app-sbom.json
```

```
I have an SBOM file at ~/projects/app/sbom.json, please upload it to Concert
```

### 2. upload_image_scan

Upload a container image vulnerability scan report.

**Parameters:**
- `file_path` (string, required): Path to the scan JSON file
- `scanner_name` (string, required): Scanner tool name (e.g., 'grype', 'trivy')

**Example Prompts:**
```
Upload the image scan from /path/to/nginx-scan.json using grype
```

```
I have a Trivy scan result at ~/scans/app-image.json, upload it to Concert
```

### 3. upload_code_scan

Upload a source code vulnerability scan report.

**Parameters:**
- `file_path` (string, required): Path to the scan JSON file
- `scanner_name` (string, required): Scanner tool name

**Example Prompts:**
```
Upload the code scan from /path/to/code-scan.json using grype
```

```
Upload my source code scan results from ~/scans/repo-scan.json using trivy scanner
```

### 4. upload_vm_scan

Upload a VM or runtime vulnerability scan report.

**Parameters:**
- `file_path` (string, required): Path to the scan CSV file
- `scanner_name` (string, required): Scanner tool name

**Example Prompts:**
```
Upload the VM scan from /path/to/vm-scan.csv using qualys
```

```
I have a Nessus scan at ~/scans/server-scan.csv, upload it to Concert
```

### 5. upload_dast_scan

Upload a DAST (Dynamic Application Security Testing) scan report.

**Parameters:**
- `file_path` (string, required): Path to the scan CSV file
- `env_name` (string, required): Environment name (e.g., 'prod', 'dev', 'staging')
- `access_point_name` (string, required): Access point name
- `access_point_url` (string, required): Access point URL

**Example Prompts:**
```
Upload the DAST scan from /path/to/dast-scan.csv for production environment with access point "web-app" at https://app.example.com
```

```
I have a DAST scan at ~/scans/app-dast.csv for the staging environment, access point is "api-gateway" at https://staging-api.example.com
```

### 6. upload_sast_scan

Upload a SAST (Static Application Security Testing) scan report.

**Parameters:**
- `file_path` (string, required): Path to the scan CSV file
- `env_name` (string, required): Environment name
- `repo_url` (string, required): Repository URL
- `repo_name` (string, required): Repository name

**Example Prompts:**
```
Upload the SAST scan from /path/to/sast-scan.csv for prod environment from repository "my-app" at https://github.com/org/my-app
```

```
I have a SAST scan at ~/scans/code-analysis.csv for dev environment, repo is "backend-service" at https://gitlab.com/company/backend-service
```

## Common Workflows

### Workflow 1: Upload Application SBOM

1. Generate your application SBOM using your preferred tool (e.g., Syft, CycloneDX)
2. Save the SBOM as a JSON file
3. In Claude Desktop, say:
   ```
   Upload the application SBOM from /path/to/my-sbom.json
   ```

### Workflow 2: Upload Container Image Scan

1. Scan your container image with Grype or Trivy:
   ```bash
   grype nginx:latest -o json > nginx-scan.json
   ```
2. In Claude Desktop, say:
   ```
   Upload the image scan from nginx-scan.json using grype
   ```

### Workflow 3: Upload Source Code Scan

1. Scan your source code repository:
   ```bash
   grype dir:/path/to/repo -o json > code-scan.json
   ```
2. In Claude Desktop, say:
   ```
   Upload the code scan from code-scan.json using grype
   ```

### Workflow 4: Batch Upload Multiple Scans

You can upload multiple scans in sequence:

```
Please upload the following scans to Concert:
1. Application SBOM from /scans/app-sbom.json
2. Image scan from /scans/nginx-scan.json using grype
3. Code scan from /scans/repo-scan.json using trivy
```

## Troubleshooting

### Error: "Missing required environment variables"

**Solution**: Ensure all required environment variables are set in your Claude Desktop configuration:
- `CONCERT_HOST`
- `CONCERT_INSTANCE_ID`
- `CONCERT_API_KEY`

### Error: "Concert API error (401)"

**Solution**: Check your API key and instance ID. The API key may be expired or invalid.

### Error: "Concert API error (404)"

**Solution**: Verify your Concert host and port are correct. Ensure the Concert API is accessible.

### Error: "ENOENT: no such file or directory"

**Solution**: Check that the file path is correct and the file exists. Use absolute paths for reliability.

### Error: "Cannot find module"

**Solution**: Ensure you've run `npm install` and `npm run build` in the project directory.

### Server Not Appearing in Claude Desktop

**Solution**:
1. Check the configuration file path is correct
2. Verify the JSON syntax is valid
3. Ensure the path to `build/index.js` is absolute
4. Restart Claude Desktop completely

### Slow Upload Times

**Solution**:
- Large files may take time to upload
- Check your network connection
- Verify Concert server is responsive
- Consider compressing large scan files if possible

## Advanced Usage

### Using with Other MCP Clients

This server follows the MCP protocol and can be used with any MCP-compatible client. Configure the client to run:

```bash
node /path/to/concert-mcp-server/build/index.js
```

With the appropriate environment variables set.

### Custom Scanner Names

When uploading scans, you can specify any scanner name. Common examples:
- `grype`
- `trivy`
- `snyk`
- `qualys`
- `nessus`
- `sonarqube`
- `checkmarx`
- `fortify`

### File Format Requirements

- **JSON files**: Must be valid JSON format
- **CSV files**: Must have headers in the first row
- **File size**: No explicit limit, but large files may take longer to upload

## Best Practices

1. **Use Absolute Paths**: Always use absolute file paths to avoid confusion
2. **Organize Scans**: Keep scan results in a dedicated directory
3. **Regular Updates**: Upload scans regularly to keep Concert data current
4. **Verify Uploads**: Check Concert UI to confirm successful uploads
5. **Backup Scans**: Keep local copies of scan results
6. **Environment Separation**: Use different instance IDs for dev/staging/prod

## Support

For issues or questions:
- Check the main [README.md](README.md)
- Review example files in the `examples/` directory
- Check Concert API documentation
- Open an issue in the repository

## Additional Resources

- [IBM Concert Documentation](https://www.ibm.com/docs/concert)
- [Model Context Protocol](https://modelcontextprotocol.io)
- [Grype Scanner](https://github.com/anchore/grype)
- [Trivy Scanner](https://github.com/aquasecurity/trivy)
- [CycloneDX SBOM](https://cyclonedx.org/)