import re
import json

with open('docs_bundle.js', 'r', encoding='utf-8') as f:
    text = f.read()

# Search for api paths and endpoints
endpoints = sorted(list(set(re.findall(r'https?://[^\s"\'`<>]+', text))))
print("=== FOUND URLS ===")
for ep in endpoints:
    if any(k in ep for k in ['fortyguard', 'api', 'v1', 'swagger', 'docs']):
        print(ep)

# Look for string literals that contain api documentation text
matches = re.findall(r'"([^"\\]*(?:\\.[^"\\]*)*)"|\'([^\'\\]*(?:\\.[^\'\\]*)*)\'', text)
docs_blocks = []
for m in matches:
    val = m[0] if m[0] else m[1]
    val = val.replace('\\n', '\n').replace('\\"', '"').replace('\\t', '\t')
    if any(k in val for k in ['api-key', 'activity_id', 'create-heatmap', 'environmental-parameters', 'satellite', 'street-view', 'heat-intelligence', 'square mile', '10 sq', 'POST /v1', 'GET /v1', '/status/']):
        if len(val) > 20:
            docs_blocks.append(val)

print(f"\nFound {len(docs_blocks)} relevant documentation blocks.")
with open('extracted_docs.txt', 'w', encoding='utf-8') as out:
    for i, b in enumerate(docs_blocks):
        out.write(f"--- BLOCK {i+1} ---\n{b}\n\n")

print("Saved extracted_docs.txt")
