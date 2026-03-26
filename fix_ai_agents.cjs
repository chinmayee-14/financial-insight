const fs = require('fs');

let content = fs.readFileSync('client/src/pages/AIAgents/AIAgents.tsx', 'utf8');

// Ensure the new component is imported and routed
if (!content.includes('AIContinuousMonitoring')) {
  content = content.replace(
    /import { NLQAgent } from "\.\/NLQAgent";/,
    `import { NLQAgent } from "./NLQAgent";\nimport { AIContinuousMonitoring } from "./AIContinuousMonitoring";`
  );
  
  content = content.replace(
    /<TabsContent value="monitoring" className="mt-0 focus-visible:outline-none">\s*<AlwaysOnMonitoringAgent \/>\s*<\/TabsContent>/,
    `<TabsContent value="monitoring" className="mt-0 focus-visible:outline-none">\n              <AIContinuousMonitoring />\n            </TabsContent>`
  );
  
  fs.writeFileSync('client/src/pages/AIAgents/AIAgents.tsx', content);
}
