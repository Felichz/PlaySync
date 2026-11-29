// Unit tests for the client's pure helpers. Run with `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { RoomState } from '../shared/protocol';
import { effectivePosition } from '../src/lib/sync';
import { fmtTime, parseDriveFileId, parseVideoId } from '../src/lib/util';

const base: RoomState = {
  room: 'TEST01',
  videoId: 'dQw4w9WgXcQ',
  videoTitle: null,
  media: null,
  isPlaying: false,
  position: 10,
  lastUpdatedAt: 1_000_000,
  queue: [],
  ended: false,
  openControl: false,
  serverTime: 1_000_000,
};

test('effectivePosition holds still while paused', () => {
  assert.equal(effectivePosition(base, base.lastUpdatedAt + 5_000), 10);
});

test('effectivePosition extrapolates while playing', () => {
  const s = { ...base, isPlaying: true };
  assert.equal(effectivePosition(s, s.lastUpdatedAt + 1_500), 11.5);
});

test('effectivePosition is 0 without a source and never negative', () => {
  assert.equal(effectivePosition({ ...base, videoId: null }, base.lastUpdatedAt), 0);
  const s = { ...base, isPlaying: true, position: 0 };
  assert.equal(effectivePosition(s, s.lastUpdatedAt - 3_000), 0);
});

test('parseVideoId accepts the YouTube link shapes and a bare id', () => {
  const id = 'dQw4w9WgXcQ';
  for (const input of [
    id,
    `https://www.youtube.com/watch?v=${id}&t=42`,
    `https://youtu.be/${id}?si=abc`,
    `youtube.com/shorts/${id}`,
    `https://www.youtube.com/live/${id}`,
    `https://www.youtube-nocookie.com/embed/${id}`,
  ]) {
    assert.equal(parseVideoId(input), id, input);
  }
  assert.equal(parseVideoId(''), null);
  assert.equal(parseVideoId('https://example.com/watch?v=dQw4w9WgXcQ'), null);
  assert.equal(parseVideoId('https://youtu.be/short'), null);
});

test('parseDriveFileId reads share links and bare ids', () => {
  const id = '1AbC-dEfGhIjKlMnOp_qR';
  assert.equal(parseDriveFileId(id), id);
  assert.equal(parseDriveFileId(`https://drive.google.com/file/d/${id}/view?usp=sharing`), id);
  assert.equal(parseDriveFileId(`https://drive.google.com/open?id=${id}`), id);
  assert.equal(parseDriveFileId(`https://drive.google.com/uc?export=download&id=${id}`), id);
  assert.equal(parseDriveFileId('https://example.com/file.mp4'), null);
});

test('fmtTime formats minutes and hours', () => {
  assert.equal(fmtTime(0), '0:00');
  assert.equal(fmtTime(65.9), '1:05');
  assert.equal(fmtTime(3_725), '1:02:05');
  assert.equal(fmtTime(Number.NaN), '0:00');
  assert.equal(fmtTime(-4), '0:00');
});
