import React, { useState, useEffect } from 'react';
import { Avatar } from '@/components/ui';
import { User, Bot, Clock, MessageSquare } from 'lucide-react';
import { getModelCallLogs } from '@/services/modelCallLogService';

interface ModelCallLog {
  id: string;
  agentName: string;
  input: string;
  output: string;
  timestamp: string;
  modelName: string;
}

const ModelCallLogPage: React.FC = () => {
  const [logs, setLogs] = useState<ModelCallLog[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedLog, setSelectedLog] = useState<ModelCallLog | null>(null);

  /**
   * 获取模型调用日志
   */
  const fetchLogs = async () => {
    setLoading(true);
    try {
      const response = await getModelCallLogs({ agentName: '', modelName: '', startDate: null, endDate: null }, 'timestamp', 'descend');
      setLogs(response.data);
      // 自动选择第一条记录
      if (response.data.length > 0 && !selectedLog) {
        setSelectedLog(response.data[0]);
      }
    } catch (error) {
      console.error('Failed to fetch model call logs:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  /**
   * 格式化时间
   */
  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="p-0 h-screen flex flex-col bg-gray-50">
      
      <div className="flex flex-1 gap-0">
        {/* 左侧对话记录列表 - iOS 风格 */}
        <div className="w-1/3 bg-white border-r border-gray-200 overflow-hidden flex flex-col">
          <div className="p-4 border-b border-gray-100">
            <div className="flex items-center">
              <MessageSquare size={18} className="text-blue-500 mr-2" />
              <h2 className="text-lg font-semibold text-gray-800">对话记录</h2>
            </div>
          </div>
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-400"></div>
            </div>
          ) : logs.length === 0 ? (
            <div className="flex flex-col justify-center items-center py-12">
              <MessageSquare size={48} className="mb-4 text-gray-300" />
              <p className="text-gray-500 font-medium">暂无调用记录</p>
              <p className="text-sm text-gray-400 mt-2">开始使用模型后，记录会显示在这里</p>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto">
              {logs.map((log) => (
                <div 
                  key={log.id} 
                  className={`p-4 border-b border-gray-100 cursor-pointer transition-all duration-200 ${selectedLog?.id === log.id ? 'bg-blue-50 border-blue-200' : 'hover:bg-gray-50'}`}
                  onClick={() => setSelectedLog(log)}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex items-center flex-1">
                      <Avatar className="mr-3 h-10 w-10 rounded-full bg-blue-100">
                        <Bot size={18} className="text-blue-600" />
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-center">
                          <h3 className="font-medium text-sm text-gray-800">{log.agentName}</h3>
                          <div className="text-xs text-gray-400 flex items-center">
                            <Clock size={12} className="mr-1" />
                            {formatTime(log.timestamp)}
                          </div>
                        </div>
                        <p className="text-xs text-gray-500 truncate mt-1">{log.input}</p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center">
                    <span className="px-2.5 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-medium">
                      {log.modelName}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        {/* 右侧对话详情 - iOS 风格 */}
        <div className="w-2/3 bg-white overflow-hidden flex flex-col">
          {selectedLog ? (
            <>
              <div className="p-4 border-b border-gray-200 flex items-center">
                <Avatar className="mr-3 h-10 w-10 rounded-full bg-blue-100">
                  <Bot size={18} className="text-blue-600" />
                </Avatar>
                <div className="flex-1">
                  <h2 className="text-lg font-semibold text-gray-800">{selectedLog.agentName}</h2>
                  <p className="text-sm text-gray-500">{selectedLog.modelName} · {formatTime(selectedLog.timestamp)}</p>
                </div>
              </div>
              <div className="flex-1 p-6 overflow-y-auto space-y-8">
                {/* 用户输入 - iOS 气泡风格 */}
                <div className="flex justify-end">
                  <div className="max-w-[80%]">
                    <div className="flex items-end justify-end mb-2">
                      <Avatar className="h-8 w-8 mr-2 rounded-full bg-gray-200">
                        <User size={14} className="text-gray-600" />
                      </Avatar>
                      <span className="text-xs text-gray-500">用户</span>
                    </div>
                    <div className="bg-blue-500 text-white rounded-2xl p-4 rounded-tr-none shadow-sm">
                      <p className="leading-relaxed">{selectedLog.input}</p>
                    </div>
                  </div>
                </div>
                
                {/* 模型输出 - iOS 气泡风格 */}
                <div className="flex">
                  <div className="max-w-[80%]">
                    <div className="flex items-end mb-2">
                      <Avatar className="h-8 w-8 mr-2 rounded-full bg-blue-100">
                        <Bot size={14} className="text-blue-600" />
                      </Avatar>
                      <span className="text-xs text-gray-500">{selectedLog.modelName}</span>
                    </div>
                    <div className="bg-gray-100 rounded-2xl p-4 rounded-tl-none shadow-sm">
                      <p className="leading-relaxed text-gray-800">{selectedLog.output}</p>
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col justify-center items-center text-gray-400 bg-gray-50">
              <div className="bg-white p-8 rounded-2xl shadow-sm">
                <Bot size={48} className="mb-4 text-blue-300" />
                <p className="text-lg font-medium text-gray-700">请选择一条对话记录</p>
                <p className="text-sm text-gray-500 mt-2 text-center">从左侧列表中选择一条记录查看详情</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ModelCallLogPage;