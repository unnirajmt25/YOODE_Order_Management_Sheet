const fs = require('fs');

let code = fs.readFileSync('src/pages/OrderDetails.jsx', 'utf8');

// Update Grid
code = code.replace(
  'className={`grid ${currentUser.role === \'QA\' ? \'grid-cols-2\' : \'grid-cols-3\'} gap-4 lg:gap-6`}',
  'className={`grid ${currentUser.role === \'QA\' ? \'grid-cols-2\' : \'grid-cols-1 lg:grid-cols-3\'} gap-4 lg:gap-6`}'
);

// Update col-span-2 to col-span-1
code = code.replace(
  'className={`${currentUser.role === \'QA\' ? \'col-span-1\' : \'col-span-2\'} flex flex-col gap-4`}',
  'className="col-span-1 flex flex-col gap-4"'
);

// Extract Communication Card
const commStartStr = '<Card className={cardStatusClass}>\n            <CardHeader title="Communication & Comments" icon={MessageSquare} />';
const commStart = code.indexOf(commStartStr);

if (commStart > -1) {
  // Find the end of this Card
  // It's closed by </Card>\n          </div>\n\n          <div className="col-span-1 flex flex-col gap-4">\n            <Card className={currentUser.role === \'QA\'
  const endMarker = '</Card>';
  let depth = 0;
  let pos = commStart;
  while(pos < code.length) {
    if (code.substr(pos, 5) === '<Card') depth++;
    if (code.substr(pos, 7) === '</Card>') {
      depth--;
      if (depth === 0) {
        break;
      }
    }
    pos++;
  }
  
  const commEnd = pos + 7;
  const commBlock = code.substring(commStart, commEnd);
  
  // Remove Communication Card
  code = code.substring(0, commStart) + code.substring(commEnd);
  
  // Insert Communication Card AFTER Design Proofs
  // Find where Design Proofs ends
  // Design Proofs card starts with: <Card className={currentUser.role === 'QA' ? `h-full shadow-lg ${cardStatusClass}` : cardStatusClass}>
  // We can just append a new column right before the ending </div> of the main grid.
  const endGridStr = '\n          {currentUser.role?.toUpperCase() !== \'DESIGNER\' && currentUser.role?.toUpperCase() !== \'QA\' && (';
  const endGridPos = code.indexOf(endGridStr);
  
  const insertBlock = `\n        </div>\n        <div className="col-span-1 flex flex-col gap-4">\n          ${commBlock}\n        `;
  
  // We need to inject it right before the last closing </div> of the 3-column grid?
  // Actually, wait. The Design Proofs column is a <div>.
  // It closes with </div>.
  // Let's insert it right before the `endGridStr`.
  code = code.substring(0, endGridPos) + `\n        </div>\n\n        <div className="col-span-1 flex flex-col gap-4">\n          ${commBlock}\n` + code.substring(endGridPos);
  
}

fs.writeFileSync('src/pages/OrderDetails.jsx', code);
console.log('Layout updated.');
