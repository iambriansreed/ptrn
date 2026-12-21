import { useContext } from 'react';

import { UIContext, UIContextProps } from '-/utils/uiContext';

export const useUIContext = (): UIContextProps => {
    const context = useContext(UIContext);
    if (!context) {
        throw new Error('useUIContext must be used within a UIProvider');
    }
    return context;
};
