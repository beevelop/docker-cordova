// Adapted for pacote 21.5.3 from https://github.com/npm/pacote/pull/549.
const assert = require('node:assert/strict');
const { readFileSync, writeFileSync } = require('node:fs');
const { createRequire } = require('node:module');
const { dirname, join } = require('node:path');

let fromCli = createRequire(join(process.cwd(), 'node_modules/cordova/package.json'));
for (const dependency of ['cordova-lib', 'cordova-fetch']) {
  fromCli = createRequire(fromCli.resolve(dependency));
}
const manifest = fromCli.resolve('pacote/package.json');
assert.equal(require(manifest).version, '21.5.3');
const pacoteRoot = dirname(manifest);

function replaceSource(source, before, after) {
  const parts = source.split(before);
  assert.equal(parts.length, 2, `pacote source changed near ${before.split('\n')[0]}`);
  return parts.join(after);
}

const dirFile = join(pacoteRoot, 'lib/dir.js');
let dir = readFileSync(dirFile, 'utf8');
dir = replaceSource(dir, "const { resolve } = require('node:path')", `const { resolve } = require('node:path')
const { once } = require('node:events')`);
dir = replaceSource(dir, `      .then(files => tar.c(tarCreateOptions(this.package), files)
        .on('error', er => stream.emit('error', er)).pipe(stream))`, `      .then(async files => {
        // Tar 8 returns a Web stream. Preserve pacote's Minipass API and backpressure.
        for await (const chunk of tar.create(tarCreateOptions(this.package), files)) {
          if (!stream.write(chunk)) {
            try {
              await once(stream, 'drain')
            } catch {
              // The stream has already emitted this error.
              return
            }
          }
        }
        stream.end()
      })`);
writeFileSync(dirFile, dir);

const fetcherFile = join(pacoteRoot, 'lib/fetcher.js');
let fetcher = readFileSync(fetcherFile, 'utf8');
fetcher = replaceSource(fetcher, `  #extract (dest, tarball) {
    const extractor = tar.x(this.#tarxOptions({ cwd: dest }))
    const p = new Promise((resolve, reject) => {
      extractor.on('end', () => {
        resolve({
          resolved: this.resolved,
          integrity: this.integrity && String(this.integrity),
          from: this.from,
        })
      })

      extractor.on('error', er => {
        log.warn('tar', er.message)
        log.silly('tar', er)
        reject(er)
      })

      tarball.on('error', er => reject(er))
    })

    tarball.pipe(extractor)
    return p
  }`, `  async #extract (dest, tarball) {
    let tarballError
    const failed = new Promise((_resolve, reject) => {
      tarball.on('error', er => {
        tarballError = er
        reject(er)
      })
    })
    const extracted = tar.extract({
      ...this.#tarxOptions({ cwd: dest }),
      input: tarball,
    }).catch(er => {
      if (!tarballError) {
        log.warn('tar', er.message)
        log.silly('tar', er)
      }
      throw er
    })

    await Promise.race([extracted, failed])
    // Tar 8 can stop at the archive boundary. Drain the original input so
    // pacote's integrity check and cache receive the complete tarball.
    const drained = (async () => {
      const chunks = tarball[Symbol.asyncIterator]()
      while (!(await chunks.next()).done) {
        // Reading each remaining chunk drives the integrity check.
      }
    })()
    await Promise.race([drained, failed])
    return {
      resolved: this.resolved,
      integrity: this.integrity && String(this.integrity),
      from: this.from,
    }
  }`);
fetcher = replaceSource(fetcher, '      noChmod: true,\n', '');
writeFileSync(fetcherFile, fetcher);

const optionsFile = join(pacoteRoot, 'lib/util/tar-create-options.js');
const options = replaceSource(readFileSync(optionsFile, 'utf8'), `    return true
  },`, `    return true
  },
  onWriteEntry: (entry) => {
    if (isPackageBin(manifest, entry.path)) {
      entry.mode |= 0o111
    }
  },`);
writeFileSync(optionsFile, options);
