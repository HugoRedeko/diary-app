const fs = require('fs');
const path = require('path');

const files = [
    'css/main.css',
    'css/components/calendar.css',
    'css/components/notes.css',
    'css/components/form.css',
    'css/components/modal.css',
    'css/components/theme.css',
    'css/notifications.css',
    'css/responsive.css'
];

let combined = '';

files.forEach(file => {
    const content = fs.readFileSync(path.join(__dirname, 'public', file), 'utf8');
    combined += `/* ${file} */\n${content}\n\n`;
});

fs.writeFileSync(path.join(__dirname, 'public', 'style.combined.css'), combined);
console.log('CSS files combined successfully!');