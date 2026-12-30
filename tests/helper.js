import { createApp } from '../src/app.js';

// Mỗi test có máy chủ và dữ liệu riêng, đồng hồ đứng yên ở thời điểm cho trước
export async function startApp(t, now = '2030-01-15T10:00') {
  const server = createApp({ now: () => now });
  await new Promise((resolve) => server.listen(0, resolve));
  t.after(() => server.close());
  const base = `http://localhost:${server.address().port}`;
  const call = async (method, path, body) => {
    const res = await fetch(base + path, { method, body: body && JSON.stringify(body) });
    return { status: res.status, body: await res.json() };
  };
  return {
    book: (date, start, end, room = 'A') =>
      call('POST', '/bookings', { room, date, start, end }),
    cancel: (id) => call('POST', `/bookings/${id}/cancel`),
    list: async () => (await call('GET', '/bookings')).body,
  };
}
