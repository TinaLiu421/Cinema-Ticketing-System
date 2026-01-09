import EventDetailPage from './event-detail.js';

const eventDetailPageInstance = new EventDetailPage();

export async function eventDetailPage(params) {
    const app = document.getElementById('app');
    const html = await eventDetailPageInstance.render(params);
    app.innerHTML = html;
    await eventDetailPageInstance.afterRender();
}
