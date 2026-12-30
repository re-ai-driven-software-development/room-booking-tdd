import test from 'node:test';
import assert from 'node:assert/strict';
import { startApp } from './helper.js';

test('Tiêu chí 1: hủy lịch chưa bắt đầu trong cùng ngày trả mã 200, lịch thành "Đã hủy"', async (t) => {
  const app = await startApp(t, '2030-01-15T10:00');
  const booked = await app.book('2030-01-15', '10:01', '11:00');
  assert.equal(booked.status, 201);

  const res = await app.cancel(booked.body.id);
  assert.equal(res.status, 200);
  assert.equal(res.body.status, 'Đã hủy');

  const [booking] = await app.list();
  assert.equal(booking.status, 'Đã hủy');
});

test('Tiêu chí 1: hủy lịch chưa bắt đầu ở ngày hôm sau trả mã 200, lịch thành "Đã hủy"', async (t) => {
  const app = await startApp(t, '2030-01-15T10:00');
  const booked = await app.book('2030-01-16', '08:00', '09:00');
  assert.equal(booked.status, 201);

  const res = await app.cancel(booked.body.id);
  assert.equal(res.status, 200);
  assert.equal(res.body.status, 'Đã hủy');

  const [booking] = await app.list();
  assert.equal(booking.status, 'Đã hủy');
});

test('Tiêu chí 2: hủy lịch đã qua trong cùng ngày bị từ chối mã 409, lịch vẫn "Đã đặt"', async (t) => {
  const app = await startApp(t, '2030-01-15T10:00');
  const booked = await app.book('2030-01-15', '08:00', '09:00');
  assert.equal(booked.status, 201);

  const res = await app.cancel(booked.body.id);
  assert.equal(res.status, 409);

  const [booking] = await app.list();
  assert.equal(booking.status, 'Đã đặt');
});

test('Tiêu chí 2: hủy lịch đã qua ở ngày hôm trước bị từ chối mã 409, lịch vẫn "Đã đặt"', async (t) => {
  const app = await startApp(t, '2030-01-15T10:00');
  const booked = await app.book('2030-01-14', '14:00', '15:00');
  assert.equal(booked.status, 201);

  const res = await app.cancel(booked.body.id);
  assert.equal(res.status, 409);

  const [booking] = await app.list();
  assert.equal(booking.status, 'Đã đặt');
});

test('Tiêu chí 2: hủy lịch đã qua giờ bắt đầu (đang diễn ra) bị từ chối mã 409, lịch vẫn "Đã đặt"', async (t) => {
  const app = await startApp(t, '2030-01-15T10:00');
  const booked = await app.book('2030-01-15', '09:30', '10:30');
  assert.equal(booked.status, 201);

  const res = await app.cancel(booked.body.id);
  assert.equal(res.status, 409);

  const [booking] = await app.list();
  assert.equal(booking.status, 'Đã đặt');
});

test('Tiêu chí 3: hủy lịch bắt đầu đúng lúc này bị từ chối mã 409, lịch vẫn "Đã đặt"', async (t) => {
  const app = await startApp(t, '2030-01-15T10:00');
  const booked = await app.book('2030-01-15', '10:00', '11:00');
  assert.equal(booked.status, 201);

  const res = await app.cancel(booked.body.id);
  assert.equal(res.status, 409);

  const [booking] = await app.list();
  assert.equal(booking.status, 'Đã đặt');
});
