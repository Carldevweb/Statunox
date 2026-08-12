import { getCACertificates } from 'node:tls';
import { X509Certificate } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const workspace = resolve(import.meta.dirname, '..');
const output = join(workspace, '.certs');
const truststore = join(output, 'windows-system-ca.p12');
const keytool = join(process.env.JAVA_HOME, 'bin', 'keytool.exe');

mkdirSync(output, { recursive: true });
rmSync(truststore, { force: true });

const certificates = getCACertificates('system').filter((certificate) =>
  new X509Certificate(certificate).subject.includes('AVG Web/Mail Shield Root'),
);

for (const [index, certificate] of certificates.entries()) {
  const certificatePath = join(output, `ca-${index}.pem`);
  writeFileSync(certificatePath, `${certificate}\n`, 'utf8');
  execFileSync(
    keytool,
    [
      '-importcert',
      '-noprompt',
      '-alias',
      `windows-system-${index}`,
      '-file',
      certificatePath,
      '-keystore',
      truststore,
      '-storetype',
      'PKCS12',
      '-storepass',
      'changeit',
    ],
    { stdio: 'ignore' },
  );
  rmSync(certificatePath, { force: true });
}

console.log(truststore);
