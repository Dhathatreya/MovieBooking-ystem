import client from './client';
import type { Show, Seat } from '../types';

export const getShows = async (): Promise<Show[]> => {
    const response = await client.get('/shows');
    return response.data.data.shows;
};

export const getShow = async (id: number): Promise<Show> => {
    // The list endpoint returns all shows, but we might want a single show endpoint if available.
    // Based on spec, we have /shows list. We might filter client side or if there's a specific endpoint.
    // Spec implies /booking/:showId page needs show details.
    // Current spec only lists /shows (list) and /shows/:id/seats. 
    // It doesn't explicitly list /shows/:id for metadata, but we can assume we get it from the list or add a helper if needed.
    // Actually, let's just use getShows for now or assume we can find it.
    // Wait, the spec says "GET /booking/:showId ... visuals seat map ... built from API /shows/:id/seats".
    // It doesn't explicitly say how to get "The Lion King" title for that page if we land directly on it.
    // We'll implementing fetching the list and finding by ID for now, or assume the backend supports /shows/:id if standard REST.
    // Let's stick to the spec: "List existing shows". I'll defer single show fetch to using the cached list or re-fetching list.

    // However, for admin creation: "List existing shows".
    // Let's implement getting the list.
    return (await getShows()).find(s => s.id === Number(id)) as Show;
};

export const getShowSeats = async (id: number): Promise<Seat[]> => {
    const response = await client.get(`/shows/${id}/seats`);
    return response.data.data.seats;
};

export const createShow = async (name: string, startTime: string, totalSeats: number): Promise<Show> => {
    // startTime should be ISO string
    const response = await client.post('/admin/shows', { name, startTime, totalSeats });
    return response.data.data.show;
};

export const deleteShow = async (id: number): Promise<void> => {
    await client.delete(`/admin/shows/${id}`);
};
