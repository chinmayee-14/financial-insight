const fs = require('fs');
const glob = require('glob');

const files = glob.sync('client/src/pages/**/*.tsx');

files.forEach(file => {
  if (file === 'client/src/pages/AICopilot.tsx' || file.includes('not-found.tsx')) return;
  
  let content = fs.readFileSync(file, 'utf8');
  
  // Try to remove <Navbar /> and its import
  const hasNavbar = content.includes('<Navbar />') || content.includes('<Navbar/>');
  
  if (hasNavbar) {
    // Remove Navbar import
    content = content.replace(/import\s+{\s*Navbar\s*}\s+from\s+['"]@\/components\/layout\/Navbar['"];?\n?/, '');
    content = content.replace(/import\s+Navbar\s+from\s+['"]@\/components\/layout\/Navbar['"];?\n?/, '');
    
    // Remove <Navbar /> component usage
    content = content.replace(/<Navbar\s*\/>\n?/g, '');
    
    // Remove duplicate flex-col wrapper around it if it was something like
    // <div className="min-h-screen flex flex-col bg-slate-50/50">
    //   <Navbar />
    //   <main className="flex-grow ...">
    // Since we'll wrap it all in AppLayout, we can just leave the main or whatever is inside,
    // but the easiest is just remove Navbar. Let's just remove Navbar, the global layout will handle the outer shell.
    
    // Also change min-h-screen flex flex-col bg-slate-50/50 to just the contents, or leave it.
    // Leaving it will just nest flexes, which is fine, but it's cleaner to remove the redundant min-h-screen wrapper if it exists just to hold the navbar and main.
    // Let's do a simple regex: 
    content = content.replace(/<div className="min-h-screen flex flex-col[^"]*">\s*<main/g, '<main');
    content = content.replace(/<\/main>\s*<\/div>/g, '</main>');

    fs.writeFileSync(file, content, 'utf8');
    console.log(`Updated ${file} to remove Navbar`);
  }
});
