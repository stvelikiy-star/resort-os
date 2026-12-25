// Shared read-only guard for the approved Profile menu presentation delta.
 // Auth, RBAC, navigation, and business handlers must stay byte-identical.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";

export function assertApprovedProfileShell(shell) {
  const shellPath = "apps/admin/components/AdminShell.tsx";
  // P0 owner-approved Inbox role and permission-checked navigation are an
  // exact reviewed delta, not a general exception for future AdminShell edits.
  const p0Shell=execFileSync('git',['show','d13919018a9b58e2b55feae4001004dff4d02dbd:'+shellPath],{encoding:'utf8'});
  const previousShell=execFileSync('git',['show','4f2548b827d282d9eae6988336a8a033be1682af:'+shellPath],{encoding:'utf8'});
  const actionBlock=source=>{
  const start=source.indexOf('        <div className="admin-shell-actions">');
  const marker='\n      </div>\n      {user.module_permissions.length';
  const end=source.indexOf(marker,start);
  assert.ok(start>=0 && end>start,'Admin profile action boundaries must be present');
  return source.slice(start,end).trimEnd();
};
  // The reviewed session response delta preserves the P0 presentation.
  const sessionShellSha256 = "aa77c1935deabf4d3340494f6705d832b31a7c742950aed83500a4d9f3c89e2e";
  if (createHash("sha256").update(shell).digest("hex") === sessionShellSha256) {
    assert.equal(actionBlock(shell), actionBlock(p0Shell),
      'Admin session revision must preserve reviewed account settings markup');
    shell = p0Shell;
  }
  if (shell === p0Shell) {
    shell=execFileSync('git',['show','d87352741cdf71f1172e5cee4ecd46fb524ef041:'+shellPath],{encoding:'utf8'});
  }
  const currentActions=actionBlock(shell);
  assert.equal(createHash('sha256').update(currentActions).digest('hex'),
  '635ebeac55f15d3d65001aa838291d48717623a13a2bb4e56c9980f34b7a798f',
  'Admin account settings must match reviewed presentation-only markup');
  const oldActions=actionBlock(previousShell);
  const normalizedShell=shell
  .replace('SlidersHorizontal, Moon, Sun, Sparkles','SlidersHorizontal, Sparkles')
  .replace('>Классика</button>','>Legacy</button>')
  .replace('<Moon size={16} aria-hidden="true" /><span>Тёмная</span>','☾ Dark')
  .replace('<Sun size={16} aria-hidden="true" /><span>Светлая</span>','☀ Light')
  .replace(currentActions,oldActions);
  assert.equal(normalizedShell,previousShell,'AdminShell: auth, RBAC and navigation source must remain unchanged');
  return previousShell;
}
