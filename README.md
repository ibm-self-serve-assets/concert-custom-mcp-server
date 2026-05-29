# Concert MCP Server

An MCP (Model Context Protocol) server for IBM Concert that enables uploading Application SBOMs and vulnerability scan reports from various security scanning tools.

## Features

This MCP server provides tools for uploading the following data types to IBM Concert:

1. **Application SBOM** - Upload ConcertDef SBOMs (Software Bill of Materials)
2. **Image Vulnerability Scans** - Upload container image scan results from Grype, Trivy, etc.
3. **Source Code Vulnerability Scans** - Upload source code scan results
4. **VM/Runtime Vulnerability Scans** - Upload virtual machine or runtime scan results
5. **DAST Scans** - Upload Dynamic Application Security Testing results
6. **SAST Scans** - Upload Static Application Security Testing results

## Installation

```bash
npm install
npm run build
```

## Configuration

Set the following environment variables before running the server:

```bash
export CONCERT_HOST="your-concert-host.example.com"
export CONCERT_PORT="443"  # Optional, defaults to 443
export CONCERT_INSTANCE_ID="0000-0000-0000-0000"
export CONCERT_API_KEY="your-api-key"
export CONCERT_AUTH_TYPE="C_API_KEY"  # Optional, defaults to C_API_KEY
```

### Environment Variables

- `CONCERT_HOST` (required): Hostname of the Concert API server
- `CONCERT_PORT` (optional): Port number (default: 443)
- `CONCERT_INSTANCE_ID` (required): Your Concert instance ID
- `CONCERT_API_KEY` (required): Your Concert API key
- `CONCERT_AUTH_TYPE` (optional): Authorization type (default: C_API_KEY)

## Usage with IBM BoB

Add this server to your IBM BoB configuration file:

### macOS
Edit `~/Library/Application Support/IBM Bob/User/globalStorage/ibm.bob-code/settings/mcp_settings.json`:

```json
{
  "mcpServers": {
    "concert": {
      "command": "node",
      "args": ["/path/to/concert-mcp-server/build/index.js"],
      "env": {
        "CONCERT_HOST": "your-concert-host.example.com",
        "CONCERT_PORT": "443",
        "CONCERT_INSTANCE_ID": "0000-0000-0000-0000",
        "CONCERT_API_KEY": "your-api-key",
        "CONCERT_AUTH_TYPE": "C_API_KEY"
      }
    }
  }
}
```
Alternatively, In BoB IDE, in chat window, go to **Settings** -> Click on **MCP** -> Locate **Global MCPs** -> **Open** and copy above content. Ensure to provide corrent values for `index.js` path in your system, CONCERT_HOST and CONCERT_API_KEY. 

## Available Tools

### 1. upload_application_sbom

Upload an Application SBOM (ConcertDef SBOM) to IBM Concert.

**Parameters:**
- `file_path` (string, required): Path to the Application SBOM JSON file

**Example:**
```
Upload the application SBOM from /path/to/my-app-sbom.json
```

### 2. upload_image_scan

Upload a vulnerability scan report for a container image.

**Parameters:**
- `file_path` (string, required): Path to the image scan JSON file
- `scanner_name` (string, required): Name of the scanner tool (e.g., 'grype', 'trivy')

**Example:**
```
Upload the image scan from /path/to/image-scan.json using grype scanner
```

### 3. upload_code_scan

Upload a vulnerability scan report for source code.

**Parameters:**
- `file_path` (string, required): Path to the code scan JSON file
- `scanner_name` (string, required): Name of the scanner tool
- `repo_url` (string, required): URL of the repository
- `repo_name` (string, required): Name of the repository

**Example:**
```
Upload the code scan from /path/to/code-scan.json using trivy scanner for repo "my-app" at https://github.com/org/my-app
```

### 4. upload_vm_scan

Upload a vulnerability scan report for a runtime or virtual machine.

**Parameters:**
- `file_path` (string, required): Path to the VM scan CSV file
- `scanner_name` (string, required): Name of the scanner tool

**Example:**
```
Upload the VM scan from /path/to/vm-scan.csv using qualys scanner
```

### 5. upload_dast_scan

Upload a DAST (Dynamic Application Security Testing) vulnerability scan report.

**Parameters:**
- `file_path` (string, required): Path to the DAST scan CSV file
- `env_name` (string, required): Environment name (e.g., 'prod', 'dev', 'staging')
- `access_point_name` (string, required): Name of the access point
- `access_point_url` (string, required): URL of the access point

**Example:**
```
Upload the DAST scan from /path/to/dast-scan.csv for prod environment with access point "web-app" at https://app.example.com
```

### 6. upload_sast_scan

Upload a SAST (Static Application Security Testing) vulnerability scan report.

**Parameters:**
- `file_path` (string, required): Path to the SAST scan CSV file
- `env_name` (string, required): Environment name (e.g., 'prod', 'dev', 'staging')
- `repo_url` (string, required): URL of the repository
- `repo_name` (string, required): Name of the repository

**Example:**
```
Upload the SAST scan from /path/to/sast-scan.csv for prod environment from repo "my-app" at https://github.com/org/my-app
```

## Development

### Build
```bash
npm run build
```

### Watch mode
```bash
npm run watch
```

### Run locally
```bash
npm run dev
```

## File Format Requirements

- **Application SBOM**: JSON format (ConcertDef SBOM)
- **Image Scan**: JSON format (Grype, Trivy, or compatible format)
- **Code Scan**: JSON format
- **VM Scan**: CSV format
- **DAST Scan**: CSV format
- **SAST Scan**: CSV format

## Troubleshooting

### Connection Issues
- Verify your `CONCERT_HOST` and `CONCERT_PORT` are correct
- Ensure your network can reach the Concert API server
- Check if you need to configure proxy settings

### Authentication Issues
- Verify your `CONCERT_API_KEY` is valid and not expired
- Ensure `CONCERT_INSTANCE_ID` matches your Concert instance
- Check that `CONCERT_AUTH_TYPE` is correct (usually `C_API_KEY`)

### File Upload Issues
- Ensure the file path is absolute or relative to the current working directory
- Verify the file format matches the expected format for the data type
- Check file permissions to ensure the server can read the file

## API Reference

This server uses the IBM Concert Ingestion API v1:

**Base URL:** `https://${CONCERT_HOST}:${CONCERT_PORT}/ingestion/api/v1/upload_files`

**Headers:**
- `accept: application/json`
- `InstanceID: ${CONCERT_INSTANCE_ID}`
- `Authorization: ${CONCERT_AUTH_TYPE} ${CONCERT_API_KEY}`
- `Content-Type: multipart/form-data`

## License

MIT

## Support

For issues related to:
- **This MCP Server**: Open an issue in this repository
- **IBM Concert**: Contact IBM Concert support
- **MCP Protocol**: See [Model Context Protocol documentation](https://modelcontextprotocol.io)
