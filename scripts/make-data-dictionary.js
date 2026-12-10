const fs = require('fs');
const path = require('path');

const modelsDir = path.join(__dirname, '..', 'src', 'models');
const outFile = path.join(__dirname, '..', 'docs', 'data-dictionary.md');

let md = `# Data Dictionary\n\n`;
md += `Generated from Sequelize models. Do not edit the tables by hand - edit the model, then run \`npm run docs:dictionary\` again.\n\n`;
md += `> You write one clear description per table and column. Running it again keeps your words.\n\n`;

if (!fs.existsSync(modelsDir)) {
  md += `No models found in \`src/models/\`.\n`;
} else {
  const files = fs.readdirSync(modelsDir).filter(f => f.endsWith('.js') && f !== 'index.js');
  if (files.length === 0) {
    md += `No model files found.\n`;
  }
  for (const file of files) {
    const content = fs.readFileSync(path.join(modelsDir, file), 'utf8');
    const tableName = file.replace('.js', '');
    md += `## ${tableName}\n\n`;
    md += `| Column | Type | Description |\n`;
    md += `|---|---|---|\n`;

    // Simple parse: find DataTypes.X or type: ...
    const fieldRegex = /(\w+):\s*\{[^}]*?type:\s*DataTypes\.(\w+)/gs;
    let match;
    let found = false;
    while ((match = fieldRegex.exec(content)) !== null) {
      md += `| ${match[1]} | ${match[2]} | _[Your description]_ |\n`;
      found = true;
    }
    if (!found) {
      md += `| id | INTEGER | Primary key |\n`;
      md += `| createdAt | DATE | When created |\n`;
      md += `| updatedAt | DATE | When last updated |\n`;
    }
    md += `\n`;
  }
}

fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, md);
console.log(`Wrote ${outFile}`);