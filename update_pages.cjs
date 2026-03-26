const fs = require('fs');
const path = require('path');

function walkDir(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    let isDirectory = fs.statSync(dirPath).isDirectory();
    isDirectory ? walkDir(dirPath, callback) : callback(path.join(dir, f));
  });
}

walkDir('./client/src/pages', function(filePath) {
  if (filePath.endsWith('.tsx') && !filePath.includes('AICopilot') && !filePath.includes('not-found')) {
    let content = fs.readFileSync(filePath, 'utf8');
    
    const hasNavbar = content.includes('<Navbar />') || content.includes('<Navbar/>') || content.includes('import { Navbar }');
    
    if (hasNavbar) {
      content = content.replace(/import\s+{\s*Navbar\s*}\s+from\s+['"]@\/components\/layout\/Navbar['"];?\n?/g, '');
      content = content.replace(/<Navbar\s*\/>\n?/g, '');
      
      // Also strip out the common wrapper div if it's there specifically for the navbar layout.
      // Often looks like:
      // <div className="min-h-screen flex flex-col bg-slate-50/50">
      //   <Navbar />
      //   <main className="...">
      // Or similar.
      // But we can safely just wrap the Router in AppLayout instead, leaving the wrappers, but removing the outer div cleans it up.
      // Actually, if we just remove Navbar, the div will just have <main> child, which is fine.
      
      fs.writeFileSync(filePath, content, 'utf8');
      console.log('Updated ' + filePath);
    }
  }
});
