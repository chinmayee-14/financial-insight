const fs = require('fs');
const glob = require('glob');

const files = glob.sync('client/src/**/*.{tsx,jsx,ts,js}');

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  let newContent = content
    .replace(/container mx-auto px-4/g, 'w-full px-4 md:px-6 lg:px-10')
    .replace(/container mx-auto/g, 'w-full px-4 md:px-6 lg:px-10')
    .replace(/max-w-7xl/g, ''); // removing max-w-7xl to let it be full width

  if (content !== newContent) {
    fs.writeFileSync(file, newContent, 'utf8');
    console.log(`Updated ${file}`);
  }
});
