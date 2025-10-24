import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Notification, NotificationType } from '../types';

interface NotificationBellProps {
  notifications: Notification[];
  onMarkAsRead: (id: string) => void;
  onMarkAllAsRead: () => void;
}

const BellIcon: React.FC = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>;
const BudgetIcon: React.FC = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="12" r="6"></circle><circle cx="12" cy="12" r="2"></circle></svg>;
const IncomeIcon: React.FC = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>;
const LoanIcon: React.FC = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 8-4 4 4 4"/><path d="M16 8v8"/></svg>;


const NOTIFICATION_ICONS: Record<NotificationType, React.ReactNode> = {
    budget: <BudgetIcon />,
    income: <IncomeIcon />,
    loan: <LoanIcon />,
};

const NOTIFICATION_COLORS: Record<NotificationType, string> = {
    budget: 'text-danger',
    income: 'text-success',
    loan: 'text-orange-400',
};

export const NotificationBell: React.FC<NotificationBellProps> = ({ notifications, onMarkAsRead, onMarkAllAsRead }) => {
    const [isOpen, setIsOpen] = useState(false);
    const unreadCount = useMemo(() => notifications.filter(n => !n.read).length, [notifications]);
    const popoverRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);
    
    const timeSince = (date: string) => {
      const seconds = Math.floor((new Date().getTime() - new Date(date).getTime()) / 1000);
      let interval = seconds / 31536000;
      if (interval > 1) return Math.floor(interval) + "y ago";
      interval = seconds / 2592000;
      if (interval > 1) return Math.floor(interval) + "mo ago";
      interval = seconds / 86400;
      if (interval > 1) return Math.floor(interval) + "d ago";
      interval = seconds / 3600;
      if (interval > 1) return Math.floor(interval) + "h ago";
      interval = seconds / 60;
      if (interval > 1) return Math.floor(interval) + "m ago";
      return "Just now";
    };

    return (
        <div className="relative" ref={popoverRef}>
            <button
                onClick={() => setIsOpen(prev => !prev)}
                className="relative text-text-secondary hover:text-accent focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-primary rounded-full p-2 transition-colors duration-200"
                aria-label={`View notifications. ${unreadCount} unread.`}
            >
                <BellIcon />
                {unreadCount > 0 && (
                    <span className="absolute top-0 right-0 block h-4 w-4 rounded-full bg-danger text-white text-xs flex items-center justify-center">
                        {unreadCount}
                    </span>
                )}
            </button>

            {isOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-secondary rounded-xl shadow-lg border border-primary z-50">
                    <div className="p-3 flex justify-between items-center border-b border-primary">
                        <h3 className="font-bold text-text-primary">Notifications</h3>
                        {notifications.length > 0 && (
                          <button onClick={onMarkAllAsRead} className="text-sm text-accent hover:underline">Mark all as read</button>
                        )}
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                        {notifications.length === 0 ? (
                            <p className="text-text-secondary text-center p-8">You have no notifications.</p>
                        ) : (
                            notifications.map(n => (
                                <div key={n.id} className={`flex gap-4 p-3 border-b border-primary transition-colors ${!n.read ? 'bg-primary' : ''}`}>
                                    <div className={`mt-1 ${NOTIFICATION_COLORS[n.type]}`}>
                                        {NOTIFICATION_ICONS[n.type]}
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-sm text-text-primary">{n.message}</p>
                                        <p className="text-xs text-text-secondary mt-1">{timeSince(n.date)}</p>
                                    </div>
                                    {!n.read && (
                                        <div className="flex items-center">
                                          <button onClick={() => onMarkAsRead(n.id)} className="w-3 h-3 bg-accent rounded-full" title="Mark as read"></button>
                                        </div>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};
