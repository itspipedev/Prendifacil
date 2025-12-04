import os
import re

# Find all widget files
for root, dirs, files in os.walk('src/modules'):
    if 'components/widgets' in root:
        for file in files:
            if file.endswith('.jsx'):
                filepath = os.path.join(root, file)
                with open(filepath, 'r', encoding='utf-8') as f:
                    content = f.read()
                
                # Fix imports
                content = content.replace('from "../../../components/ui/', 'from "../../../../components/ui/')
                content = content.replace('from "../../../components/PermissionGate"', 'from "../../../../components/PermissionGate.jsx"')
                content = content.replace('from "../../../components/PermissionGate.jsx"', 'from "../../../../components/PermissionGate.jsx"')
                content = content.replace('.jsx.jsx', '.jsx')
                
                with open(filepath, 'w', encoding='utf-8') as f:
                    f.write(content)
                
                print(f'Fixed: {filepath}')
