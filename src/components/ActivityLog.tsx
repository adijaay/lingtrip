import { motion } from 'motion/react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { ArrowLeft, User, Vote, Move, CheckCircle, XCircle, Clock } from 'lucide-react';

interface Activity {
  id: string;
  type: 'vote' | 'reorder' | 'approval';
  actor: 'JAY' | 'LING';
  itemName: string;
  details: string;
  timestamp: Date;
  status: 'accepted' | 'rejected' | 'pending';
}

interface ActivityLogProps {
  currentActor: 'JAY' | 'LING';
  activities: Activity[];
  onBack: () => void;
  onClearLog?: () => void;
}

export function ActivityLog({ currentActor, activities, onBack, onClearLog }: ActivityLogProps) {
  const actorTheme = currentActor === 'JAY' ? 'gray' : 'pink';
  
  const sortedActivities = [...activities].sort((a, b) => 
    b.timestamp.getTime() - a.timestamp.getTime()
  );

  const formatTime = (date: Date) => {
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return date.toLocaleDateString();
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'vote':
        return <Vote className="w-4 h-4" />;
      case 'reorder':
        return <Move className="w-4 h-4" />;
      case 'approval':
        return <CheckCircle className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'accepted':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'rejected':
        return <XCircle className="w-4 h-4 text-red-600" />;
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-600" />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className={`sticky top-0 z-40 bg-background border-b border-border p-4 ${
        actorTheme === 'gray' ? 'bg-gray-50' : 'bg-pink-50'
      }`}>
        <div className="flex items-center justify-between">
          <Button variant="ghost" onClick={onBack} className="p-2">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          
          <div className="text-center">
            <h2>Activity Log</h2>
            <p className="text-sm text-muted-foreground">
              {activities.length} activities
            </p>
          </div>
          
          {onClearLog && activities.length > 0 && (
            <Button 
              variant="ghost" 
              onClick={onClearLog}
              className="text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              Clear
            </Button>
          )}
        </div>
      </div>

      {/* Activity List */}
      <div className="p-4 space-y-3">
        {sortedActivities.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-12"
          >
            <Clock className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
            <h3 className="text-muted-foreground">No activity yet</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Actions and changes will appear here
            </p>
          </motion.div>
        ) : (
          sortedActivities.map((activity, index) => (
            <motion.div
              key={activity.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="p-4 shadow-sm">
                <div className="flex items-start space-x-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                    activity.actor === 'JAY' ? 'bg-gray-100 text-gray-600' : 'bg-pink-100 text-pink-600'
                  }`}>
                    {getActivityIcon(activity.type)}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center space-x-2">
                        <Badge 
                          variant="secondary" 
                          className={`text-xs ${
                            activity.actor === 'JAY' 
                              ? 'bg-gray-100 text-gray-700' 
                              : 'bg-pink-100 text-pink-700'
                          }`}
                        >
                          {activity.actor}
                        </Badge>
                        
                        <span className="text-sm text-muted-foreground">
                          {formatTime(activity.timestamp)}
                        </span>
                      </div>
                      
                      {getStatusIcon(activity.status)}
                    </div>
                    
                    <div className="space-y-1">
                      <p className="text-sm">
                        <span className="font-medium">{activity.itemName}</span>
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {activity.details}
                      </p>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))
        )}
      </div>

      {/* Summary Stats */}
      {sortedActivities.length > 0 && (
        <div className="p-4 mt-6">
          <Card className="p-4 bg-muted/50">
            <h4 className="mb-3">Summary</h4>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-lg font-medium">
                  {sortedActivities.filter(a => a.type === 'vote').length}
                </div>
                <div className="text-xs text-muted-foreground">Votes</div>
              </div>
              <div>
                <div className="text-lg font-medium">
                  {sortedActivities.filter(a => a.type === 'reorder').length}
                </div>
                <div className="text-xs text-muted-foreground">Reorders</div>
              </div>
              <div>
                <div className="text-lg font-medium">
                  {sortedActivities.filter(a => a.status === 'accepted').length}
                </div>
                <div className="text-xs text-muted-foreground">Accepted</div>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}