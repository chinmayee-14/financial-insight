const fs = require('fs');

let content = fs.readFileSync('client/src/pages/AIAgents/NLQAgent.tsx', 'utf8');

if (content.includes("Action Required")) {
  console.log("UI patches were applied successfully.");
} else {
  console.log("UI patches NOT applied correctly.");
}
