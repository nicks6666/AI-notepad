'use client';

import { AppLayout } from '@/components/layout/AppLayout';
import AIChat from '@/components/ai/AIChat';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Bot, Lightbulb, Zap } from 'lucide-react';

export default function AIPage() {
  return (
    <AppLayout>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-foreground mb-2">AI智能助手</h1>
        <p className="text-muted-foreground">
          用自然语言创建结构化笔记
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* AI聊天界面 */}
        <div className="lg:col-span-2">
          <AIChat />
        </div>

        {/* 使用说明 */}
        <div className="space-y-6">
          <Card className="glass-card">
            <CardHeader className="glass-header">
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="w-5 h-5" />
                使用说明
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-4">
              <div className="space-y-3">
                <h4 className="font-medium flex items-center gap-2">
                  <Zap className="w-4 h-4 text-yellow-400" />
                  如何与AI对话？
                </h4>
                <ul className="text-sm space-y-2 text-muted-foreground">
                  <li>• 用自然语言描述您想记录的事情</li>
                  <li>• AI会自动提取时间、地点和内容</li>
                  <li>• 生成的结构化数据会保存到记事本</li>
                </ul>
              </div>

              <div className="space-y-3">
                <h4 className="font-medium">📝 示例输入</h4>
                <div className="text-sm space-y-2">
                  <div className="bg-white/10 p-2 rounded text-muted-foreground">
                    "明天下午3点在会议室参加项目会议"
                  </div>
                  <div className="bg-white/10 p-2 rounded text-muted-foreground">
                    "下周一上午10点去机场接客户"
                  </div>
                  <div className="bg-white/10 p-2 rounded text-muted-foreground">
                    "记得周五晚上7点去健身房锻炼"
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-medium">🎯 结构化输出</h4>
                <div className="text-sm space-y-2 text-muted-foreground">
                  <p>AI会生成包含以下字段的JSON数据：</p>
                  <ul className="space-y-1 ml-4">
                    <li>• <strong>地点</strong>：事件发生的位置</li>
                    <li>• <strong>时间</strong>：具体的时间安排</li>
                    <li>• <strong>内容</strong>：事件的详细描述</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader className="glass-header">
              <CardTitle className="flex items-center gap-2">
                <Bot className="w-5 h-5" />
                功能特性
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  <span>智能解析自然语言</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                  <span>自动提取关键信息</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                  <span>结构化数据存储</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                  <span>实时对话交互</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}