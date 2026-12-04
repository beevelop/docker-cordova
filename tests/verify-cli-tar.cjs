const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { mkdirSync, readFileSync, statSync, writeFileSync } = require('node:fs');
const { createRequire } = require('node:module');
const { join } = require('node:path');

const [, , npmRoot, workdir] = process.argv;
let fromCli = createRequire(require.resolve(join(npmRoot, 'cordova/package.json')));
for (const dependency of ['cordova-lib', 'cordova-fetch']) {
  fromCli = createRequire(fromCli.resolve(dependency));
}
const pacote = fromCli('pacote');
const fromPacote = createRequire(fromCli.resolve('pacote'));
const tarManifest = fromPacote.resolve('tar/package.json');
assert.equal(require(tarManifest).version, '8.1.2');

const fromNpm = createRequire(require.resolve(join(npmRoot, 'npm/package.json')));
const Arborist = fromNpm('@npmcli/arborist');

async function verifyPackAndExtract() {
  const source = mkdirSync(join(workdir, 'archive-source'), { recursive: true });
  const destination = join(workdir, 'archive-output');
  const archive = join(workdir, 'example.tgz');
  const cache = join(workdir, 'pacote-cache');
  const contents = 'console.log("Cordova archive smoke test");\n';
  writeFileSync(join(source, 'example.js'), contents);
  writeFileSync(join(source, 'package.json'), JSON.stringify({
    name: 'cordova-archive-smoke', version: '1.0.0', bin: { example: 'example.js' },
  }));

  const bytes = await pacote.tarball(source, { Arborist, cache });
  const integrity = `sha512-${createHash('sha512').update(bytes).digest('base64')}`;
  writeFileSync(archive, bytes);
  await pacote.extract(archive, destination, { integrity, cache });
  assert.equal(readFileSync(join(destination, 'example.js'), 'utf8'), contents);
  assert.ok(statSync(join(destination, 'example.js')).mode & 0o100);
  console.log(`Cordova's pacote packed and verified an archive using tar 8.1.2 at ${tarManifest}`);
}

verifyPackAndExtract().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
