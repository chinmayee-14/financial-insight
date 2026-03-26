const fs = require('fs');

// 1. Fix Navbar hydration warnings (<Link> component doesn't need <a> inside it with newer wouter)
let navbarContent = fs.readFileSync('client/src/components/layout/Navbar.tsx', 'utf8');

// The hydration error is caused by wouter <Link href="..."><a>...</a></Link> 
// In wouter v3+, Link itself renders an <a> tag
navbarContent = navbarContent.replace(/<Link href="([^"]+)">\s*<a([^>]*)>(.*?)<\/a>\s*<\/Link>/g, '<Link href="$1" $2>$3</Link>');

// We also need to fix occurrences like:
// <Link href="...">
//   <a className="...">
//     <span>...</span>
//   </a>
// </Link>
navbarContent = navbarContent.replace(/<Link href="([^"]+)">\s*<a className="([^"]+)">\s*(.*?)\s*<\/a>\s*<\/Link>/gs, '<Link href="$1" className="$2">\n  $3\n</Link>');

// Replace any remaining <Link>...<a>...</a></Link> structures that might be more complex
navbarContent = navbarContent.replace(/<Link href="([^"]+)">\s*<a([^>]*)>\s*(.*?)\s*<\/a>\s*<\/Link>/gs, '<Link href="$1" $2>\n  $3\n</Link>');

fs.writeFileSync('client/src/components/layout/Navbar.tsx', navbarContent);

// 2. Fix nested Navbars
// Some pages might be rendering their own navbars inside AppLayout
const pagesDir = 'client/src/pages/';
const pageFiles = fs.readdirSync(pagesDir).filter(f => f.endsWith('.tsx'));

for (const file of pageFiles) {
  let content = fs.readFileSync(pagesDir + file, 'utf8');
  if (content.includes('import Navbar') || content.includes('import { Navbar')) {
    // Remove the Navbar import
    content = content.replace(/import.*?Navbar.*?;\n?/g, '');
    // Remove the <Navbar /> component usage
    content = content.replace(/<Navbar\s*\/>\n?/g, '');
    fs.writeFileSync(pagesDir + file, content);
  }
}

// 3. Fix Layout spacing (ensure content doesn't overlap with sticky navbar)
let appLayoutContent = fs.readFileSync('client/src/components/layout/AppLayout.tsx', 'utf8');

// Ensure AppLayout has a proper container for the children
if (appLayoutContent.includes('<main className="flex-1">')) {
  // It's probably fine, but let's check if it needs margin top
  if (!appLayoutContent.includes('pt-') && appLayoutContent.includes('sticky')) {
    appLayoutContent = appLayoutContent.replace(/<main className="([^"]+)">/, '<main className="$1 pt-6">');
    fs.writeFileSync('client/src/components/layout/AppLayout.tsx', appLayoutContent);
  }
} else if (appLayoutContent.includes('<main>')) {
  appLayoutContent = appLayoutContent.replace(/<main>/, '<main className="flex-1 pt-6 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">');
  fs.writeFileSync('client/src/components/layout/AppLayout.tsx', appLayoutContent);
}

