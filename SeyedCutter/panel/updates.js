(function () {
  'use strict';
  const box = document.getElementById('updates');
  const button = box.querySelector('button');
  const note = box.querySelector('output');
  const {repo, version, folder, prefix} = box.dataset;
  let candidate;

  function newer(next) {
    const current = version.split('.').map(Number);
    const parts = next.split('.').map(Number);
    for (let i = 0; i < 3; i++) {
      if (parts[i] !== current[i]) return parts[i] > current[i];
    }
    return false;
  }

  button.onclick = async function () {
    button.disabled = true;
    try {
      const node = window.cep_node ? window.cep_node.require : require;
      const fs = node('fs'), path = node('path'), proc = node('process');
      const Buffer = node('buffer').Buffer;
      const dir = path.dirname(node('url').fileURLToPath(location.href));
      const root = folder === 'SeyedCutter' ? path.dirname(dir) : dir;
      function fetchBytes(url, redirects = 0) {
        return new Promise((resolve, reject) => {
          if (!url.startsWith('https://') || redirects > 4) return reject(Error('Invalid redirect'));
          const request = node('https').get(url, {headers: {'User-Agent': folder + '/' + version}}, res => {
            res.on('error', reject);
            if (res.statusCode !== 200) {
              res.resume();
              if ([301,302,307,308].includes(res.statusCode) && res.headers.location)
                return resolve(fetchBytes(res.headers.location, redirects + 1));
              return reject(Error('GitHub HTTP ' + res.statusCode));
            }
            const chunks = [];
            let size = 0;
            res.on('data', chunk => {
              size += chunk.length;
              if (size > 160000000) request.destroy(Error('Package too large'));
              else chunks.push(chunk);
            });
            res.on('end', () => resolve(Buffer.concat(chunks)));
          });
          request.setTimeout(60000, () => request.destroy(Error('Connection timed out')));
          request.on('error', reject);
        });
      }
      if (!candidate) {
        note.textContent = 'Checking GitHub…';
        const release = JSON.parse((await fetchBytes('https://api.github.com/repos/MehdiMM/' + repo + '/releases/latest')).toString());
        if (!/^v\d+\.\d+\.\d+$/.test(release.tag_name)) throw Error('Unsupported release tag');
        const next = release.tag_name.slice(1);
        if (!newer(next)) {
          note.textContent = 'Up to date · ' + version;
          return;
        }
        const name = prefix + next + '.zip';
        const asset = release.assets.find(item => item.name === name);
        if (!asset || !/^sha256:[a-f0-9]{64}$/.test(asset.digest)) throw Error('Verified package unavailable');
        candidate = {next, name, digest: asset.digest};
        note.textContent = (release.body || '') + '\nFinish active work before installing. Restart Premiere afterward.';
        button.textContent = 'Install ' + next;
        return;
      }

      if (path.basename(root) !== folder || path.basename(path.dirname(root)).toLowerCase() !== 'extensions')
        throw Error('Use the standard CEP extensions folder.');
      const parent = path.dirname(path.dirname(root));
      fs.accessSync(parent, fs.constants.W_OK);
      note.textContent = 'Downloading…';
      const data = await fetchBytes('https://github.com/MehdiMM/' + repo + '/releases/download/v' + candidate.next + '/' + candidate.name);
      if ('sha256:' + node('crypto').createHash('sha256').update(data).digest('hex') !== candidate.digest)
        throw Error('Download verification failed');
      const stage = fs.mkdtempSync(path.join(parent, folder + '-update-'));
      const zip = path.join(stage, 'package.zip');
      fs.writeFileSync(zip, data);
      note.textContent = 'Installing…';
      const win = proc.platform === 'win32';
      fs.mkdirSync(path.join(stage,'unpack'));
      const exe = win ? path.join(proc.env.SystemRoot, 'System32/tar.exe') : '/usr/bin/ditto';
      const args = win ? ['-xf',zip,'-C',path.join(stage,'unpack')] :
        ['-x','-k',zip,path.join(stage,'unpack')];
      await new Promise((resolve,reject) => node('child_process').execFile(exe,args,
        {cwd:stage,windowsHide:true}, err => err ? reject(err) : resolve()));
      fs.unlinkSync(zip);
      const incoming = path.join(stage,'unpack',folder);
      const manifest = fs.readFileSync(path.join(incoming,'CSXS','manifest.xml'),'utf8');
      if (!manifest.includes('ExtensionBundleVersion="' + candidate.next + '"')) throw Error('Incorrect package version');
      const required = folder === 'SeyedCutter' ? ['panel/panel.html','panel/jsx/host.jsx'] :
        ['index.html','engine/recognize.exe','engine/fa.tzf','engine/vad.onnx'];
      required.forEach(file => fs.accessSync(path.join(incoming,file)));
      const backup = path.join(stage,'previous');
      fs.renameSync(root, backup);
      try { fs.renameSync(incoming,root); }
      catch (err) { fs.renameSync(backup,root); throw err; }
      button.hidden = true;
      note.textContent = 'Installed ' + candidate.next + '. Restart Premiere Pro. Backup: ' + backup;
    } catch (error) {
      note.textContent = ['EACCES','EPERM'].includes(error.code) ?
        'Access denied. Use a per-user CEP installation and close active jobs.' : error.message;
    } finally { button.disabled = false; }
  };
})();
