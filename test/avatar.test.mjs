import test from 'node:test';
import assert from 'node:assert/strict';
import { avatarInitials } from '../src/avatar.tsx';

test('avatarInitials handles Latin multi-word, single-word, CJK, and empty names', () => {
  assert.equal(avatarInitials('Alex Chen'), 'AC');
  assert.equal(avatarInitials('  Ada   Lovelace  '), 'AL');
  assert.equal(avatarInitials('Grace Hopper Murray'), 'GM');
  assert.equal(avatarInitials('Studio'), 'ST');
  assert.equal(avatarInitials('A'), 'A');
  assert.equal(avatarInitials('林清'), '林清');
  assert.equal(avatarInitials('欧阳明月'), '明月');
  assert.equal(avatarInitials('张伟强'), '伟强');
  assert.equal(avatarInitials(''), '?');
  assert.equal(avatarInitials('   '), '?');
});
