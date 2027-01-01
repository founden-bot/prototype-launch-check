// Rebuild the public sample ZIPs and their matching palettes together.
// node make.cjs  (Node and the zip utility). No network or third party packages.
const fs = require('node:fs');
const {join} = require('node:path');
const {execFileSync} = require('node:child_process');
const os = require('node:os');
process.chdir(__dirname);

const base = ['151632','292949','41577d','648cb2','b2cece','ffcb82','e97b63','a54158'];
const extension = ['221938','3e365b','6d648d','9a7da5','c191a9','f0a797','ffecaf','fff8d6'];
const license = 'Use, edit and share these colors in any personal or commercial work. No credit needed.\n';
const samples = [base,base.concat(extension)].map(colors => {
  const count = colors.length;
  const edition = 'Harbor Lights ' + count;
  const stem = 'Harbor-Lights-' + count;
  const rgb = colors.map((hex,i)=>[0,2,4].map(pos=>String(parseInt(hex.slice(pos,pos+2),16)).padStart(3)).join(' ') + '    Harbor ' + (i+1));
  const files = {
    [stem + '.hex']:colors.join('\n')+'\n',
    [stem + '.gpl']:['GIMP Palette', 'Name: '+edition, 'Columns: 8', '#', ...rgb, ''].join('\n'),
    'Readme.txt':[edition, '', count+' colors in HEX and GIMP palette formats. Choose one file for your editor.',
      count===8 ? 'Original edition.' : 'Expanded edition. The first 8 colors match the original. The next 8 add dusk tones.',
      '', license, 'Founden | Edition Check sample', ''].join('\n')
  };
  const cwd = fs.mkdtempSync(join(os.tmpdir(),'harbor-'));
  for (const [file,body] of Object.entries(files)) {
    const dest = join(cwd,file);
    fs.writeFileSync(dest,body,{mode:0o644});
    fs.utimesSync(dest, new Date('2027-01-01T00:00:00Z'), new Date('2027-01-01T00:00:00Z'));
  }
  const bytes = execFileSync('zip',['-q','-X','-0','-',...Object.keys(files)],{cwd,env:{PATH:process.env.PATH,TZ:'UTC'}});
  for (const file of Object.keys(files)) fs.unlinkSync(join(cwd,file));
  fs.rmdirSync(cwd);
  return {colors, edition, name:stem+'.zip', zip:bytes.toString('base64')};
});
const out = 'const palettes = ' + JSON.stringify(samples,null,2) + ';\n';
fs.writeFileSync('samples.js',out);
const offline = fs.readFileSync('index.html','utf8')
  .replace('src="founden.png"','src="data:image/png;base64,'+fs.readFileSync('founden.png').toString('base64')+'"')
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+fs.readFileSync('style.css','utf8')+'</style>')
  .replace('<script src="samples.js"></script>',()=>'<script>'+out+'</script>')
  .replace('<script src="app.js"></script>',()=>'<script>'+fs.readFileSync('app.js','utf8')+'</script>')
  .replace('href="Edition-Check.html" download','hidden');
fs.writeFileSync('Edition-Check.html',offline);
// The same standalone app also runs in a marketplace iframe. Its URL has
// no placement parameters, so attribute that edition in the document.
if(process.argv[2]) {
  const dist = process.argv[2];
  fs.mkdirSync(dist,{recursive:true});
  for (const [file,via] of [['index.html','itch'],['Edition-Check.html','itch-file']]) {
    fs.writeFileSync(join(dist,file),offline.replace('<body>','<body data-via="'+via+'">'));
  }
  execFileSync('zip',['-q','-X','Edition-Check-Web.zip','index.html'],{cwd:dist});
  execFileSync('zip',['-q','-X','Edition-Check-Offline.zip','Edition-Check.html'],{cwd:dist});
}
