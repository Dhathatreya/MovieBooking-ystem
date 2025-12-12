import React, { createContext, useContext, useState, useEffect, type ReactNode, useCallback } from 'react';
import type { Show } from '../types';
import * as showsApi from '../api/shows';

interface ShowsContextType {
    shows: Show[];
    isLoading: boolean;
    error: string | null;
    refreshShows: () => Promise<void>;
    getShowById: (id: number) => Show | undefined;
}

const ShowsContext = createContext<ShowsContextType | undefined>(undefined);

export const ShowsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [shows, setShows] = useState<Show[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const fetchShows = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const data = await showsApi.getShows();
            setShows(data);
        } catch (err: any) {
            setError(err.message || 'Failed to fetch shows');
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchShows();
    }, [fetchShows]);

    const getShowById = (id: number) => {
        return shows.find(s => s.id === id);
    };

    return (
        <ShowsContext.Provider value={{
            shows,
            isLoading,
            error,
            refreshShows: fetchShows,
            getShowById
        }}>
            {children}
        </ShowsContext.Provider>
    );
};

export const useShows = () => {
    const context = useContext(ShowsContext);
    if (context === undefined) {
        throw new Error('useShows must be used within a ShowsProvider');
    }
    return context;
};
