import { execFileSync } from 'node:child_process';
import { setTimeout } from 'node:timers/promises';
import {
  assertVersion,
  packageName,
  publishedDate,
  readNotes,
  readRegistry,
  renderRelease,
} from './release-notes.mjs';

const [, , version, mode] = process.argv;
assertVersion(version);
if (mode !== undefined && mode !== '--dry-run') throw new Error('Expected --dry-run or no option');
const dryRun = mode === '--dry-run';
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const tag = (value) => git('rev-parse', '--verify', `refs/tags/${value}^{commit}`);
const notes = await readNotes(version);
const commit = tag(version);
const previous = tag(notes.previousVersion);
git('merge-base', '--is-ancestor', previous, commit);
const manifest = JSON.parse(git('show', `${commit}:package.json`));
if (manifest.name !== packageName || manifest.version !== version) {
  throw new Error(`Tag ${version} does not contain ${packageName}@${version}`);
}

const repository = process.env.GITHUB_REPOSITORY || 'antvis/GPT-Vis';
if (!/^[\w.-]+\/[\w.-]+$/.test(repository)) throw new Error('Invalid GitHub repository');
const notesCommit = git('rev-parse', 'HEAD');
const assets = `https://raw.githubusercontent.com/${repository}/${notesCommit}/site/public/releases/${version}`;
const body = renderRelease(notes, assets);

if (dryRun) {
  console.log(body);
} else {
  const token = process.env.GH_TOKEN;
  if (!token || !process.env.GITHUB_REPOSITORY)
    throw new Error('GitHub Actions credentials are required');

  let registry;
  for (let attempt = 0; attempt < 25; attempt++) {
    registry = await readRegistry();
    if (publishedDate(registry, version) && publishedDate(registry, notes.previousVersion)) break;
    if (attempt < 24) await setTimeout(5000);
  }
  if (!publishedDate(registry, version) || !publishedDate(registry, notes.previousVersion)) {
    throw new Error(
      `npm did not confirm ${version} and its previous release ${notes.previousVersion}`,
    );
  }
  const publishedCommit = registry.versions[version].gitHead;
  if (publishedCommit && publishedCommit !== commit) {
    throw new Error(`npm gitHead for ${version} does not match the release tag`);
  }

  async function github(path, payload) {
    const response = await fetch(`https://api.github.com/repos/${repository}${path}`, {
      method: payload ? 'POST' : 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'Content-Type': 'application/json',
        'User-Agent': 'GPT-Vis-release-announcements',
      },
      body: payload ? JSON.stringify(payload) : undefined,
      signal: AbortSignal.timeout(20000),
    });
    if (!payload && response.status === 404) return undefined;
    if (!response.ok)
      throw new Error(`GitHub ${path}: HTTP ${response.status} ${await response.text()}`);
    return response.json();
  }

  const existing = await github(`/releases/tags/${version}`);
  if (existing) {
    if (existing.draft || existing.prerelease)
      throw new Error(`Release ${version} needs manual review`);
    console.log(`Release already published: ${existing.html_url}`);
  } else {
    const generated = await github('/releases/generate-notes', {
      tag_name: version,
      target_commitish: commit,
      previous_tag_name: notes.previousVersion,
      configuration_file_path: '.github/release.yaml',
    });
    const created = await github('/releases', {
      tag_name: version,
      name: `GPT-Vis ${version}`,
      target_commitish: commit,
      body: `${body}\n\n---\n\n${generated.body}`,
      draft: false,
      prerelease: false,
      make_latest: registry['dist-tags']?.latest === version ? 'true' : 'false',
    });
    console.log(`Published announcement: ${created.html_url}`);
  }
}
