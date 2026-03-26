const fs = require('fs');

let content = fs.readFileSync('client/src/App.tsx', 'utf8');

// Ensure the new component is imported and routed
if (!content.includes('AIContinuousMonitoring')) {
  content = content.replace(
    /import { NLQAgent } from "\.\/pages\/AIAgents\/NLQAgent";/,
    `import { NLQAgent } from "./pages/AIAgents/NLQAgent";\nimport { AIContinuousMonitoring } from "./pages/AIAgents/AIContinuousMonitoring";`
  );
  
  content = content.replace(
    /<Route path="\/dashboard\/ai-agents\/nlq" component=\{NLQAgent\} \/>/,
    `<Route path="/dashboard/ai-agents/nlq" component={NLQAgent} />\n            <Route path="/dashboard/ai-agents/monitoring" component={AIContinuousMonitoring} />`
  );
  
  fs.writeFileSync('client/src/App.tsx', content);
}
