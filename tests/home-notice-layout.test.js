import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

test('首页公告组件占满图标后的剩余宽度', async () => {
  const source = await readFile(new URL('../src/views/Home.vue', import.meta.url), 'utf8');
  const noticeRule = source.match(/\.notice-bar\s+:deep\(\.van-notice-bar\)\s*\{([^}]*)\}/s)?.[1] ?? '';

  assert.match(noticeRule, /\bflex\s*:\s*1\b/, '公告组件需要参与父级 flex 布局并占满剩余空间');
  assert.match(noticeRule, /\bmin-width\s*:\s*0\b/, '公告组件需要允许内部滚动容器收缩');
});
