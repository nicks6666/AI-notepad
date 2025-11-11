'use client';

import { useState, useRef, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Bot, Send, Loader2, CheckCircle, Code, Copy } from 'lucide-react';
import OpenAI from 'openai';

interface AIMessage {
  id: string;
  content: string;
  isUser: boolean;
  timestamp: Date;
}

interface AIStruct {
  location?: string;
  time?: string;
  content: string;
}

export default function AIChat() {
  const [messages, setMessages] = useState<AIMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const [currentStream, setCurrentStream] = useState<string>('');
  const [currentStreamContent, setCurrentStreamContent] = useState<string>('');
  const [lastGeneratedNote, setLastGeneratedNote] = useState<any>(null);
  const [parsedJson, setParsedJson] = useState<AIStruct | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 初始化OpenAI客户端
  const openai = new OpenAI({
    baseURL: process.env.NEXT_PUBLIC_OPENAI_API_URL || 'https://api.deepseek.com/v1',
    apiKey: process.env.NEXT_PUBLIC_OPENAI_API_KEY || process.env.OPENAI_API_KEY,
    dangerouslyAllowBrowser: true // 允许在浏览器中使用
  });

  useEffect(() => {
    scrollToBottom();
  }, [messages, currentStream, currentStreamContent, parsedJson]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // 使用OpenAI流式解析自然语言为结构化数据
  const parseNaturalLanguageStream = async (text: string, streamMessageId: string) => {
    try {
      setStreaming(true);
      setCurrentStream('');
      setCurrentStreamContent('');

      const stream = await openai.chat.completions.create({
        model: "DeepSeek-R1-0528",
        messages: [
          {
            role: "system",
            content: `你是一个智能笔记助手。请将用户输入的自然语言解析为结构化JSON数据。
            
            要求：
            1. 提取事件的地点信息（如：会议室、咖啡厅、机场等）
            2. 今天是${new Date().toLocaleDateString()}，以今天日期为基准提取事件的时间信息，必须将相对时间转换为精准的绝对时间格式：YYYY-MM-DD HH:mm:ss
            3. 提取事件的主要内容
            
            时间转换规则：
            - 今天：转换为当前日期的 YYYY-MM-DD HH:mm:ss
            - 明天：转换为当前日期+1天的 YYYY-MM-DD HH:mm:ss
            - 后天：转换为当前日期+2天的 YYYY-MM-DD HH:mm:ss
            - 本周X：转换为本周对应日期的 YYYY-MM-DD HH:mm:ss
            - 下周X：转换为下周对应日期的 YYYY-MM-DD HH:mm:ss
            - 下个月X号：转换为下个月对应日期的 YYYY-MM-DD HH:mm:ss
            
            返回格式必须是严格的JSON：
            {
              "location": "提取的地点信息，如果没有则返回null",
              "time": "精准的绝对时间，格式为YYYY-MM-DD HH:mm:ss，如果没有则返回此刻",
              "content": "事件的详细内容"
            }
            
            示例：
            输入："明天下午3点在会议室参加项目会议"
            输出：{"location": "会议室", "time": "2025-10-23 15:00:00", "content": "参加项目会议"}
            
            输入："下周一上午10点去健身房锻炼"
            输出：{"location": "健身房", "time": "2025-10-28 10:00:00", "content": "去健身房锻炼"}
            
            请直接返回JSON，不要添加任何解释性文字。`
          },
          {
            role: "user",
            content: text
          }
        ],
        temperature: 0.3,
        max_tokens: 1000,
        stream: true
      });

      let thinkResponse = '';
      let fullResponse = '';
      let jsonStart = false;

      for await (const chunk of stream) {
        // 使用类型断言来处理 DeepSeek 特有的 reasoning_content 字段
        const delta = chunk.choices[0]?.delta as any;
        const thinkContent = delta?.reasoning_content || '';
        const content = delta?.content || '';
        if (thinkContent) {
          thinkResponse += thinkContent;

          setCurrentStream(thinkResponse);
        }
        if (content) {
          fullResponse += content;

          setCurrentStreamContent(fullResponse)
          // 检测JSON开始
          if (!jsonStart && (content.includes('{') || content.includes('['))) {
            jsonStart = true;
          }

          // 只显示JSON内容部分
          if (jsonStart) {
            // 实时更新消息内容
            setMessages(prev => prev.map(msg =>
              msg.id === streamMessageId
                ? { ...msg, content: `🔍 正在解析您的输入...\n\n📋 解析进度：\n\`\`\`json\n${fullResponse}\n\`\`\`` }
                : msg
            ));
          }
        }
        console.log(thinkResponse, fullResponse);
        
      }

      setStreaming(false);

      // 尝试解析JSON响应
      try {
        // 清理响应，只保留JSON部分
        const jsonMatch = fullResponse.match(/\{[\s\S]*\}/) || fullResponse.match(/\[[\s\S]*\]/);
        const jsonContent = jsonMatch ? jsonMatch[0] : fullResponse;
        const aiStruct = JSON.parse(jsonContent);
        setParsedJson(aiStruct);
        return aiStruct;
      } catch (parseError) {
        console.error('JSON解析失败:', parseError);
        throw new Error('AI返回的JSON格式不正确');
      }

    } catch (error) {
      console.error('AI流式解析失败:', error);
      setStreaming(false);

      // 如果AI调用失败，使用备用方案
      const locationMatch = text.match(/(?:在|到|去)([^，。！？]+?)(?:进行|做|参加|处理)/) ||
        text.match(/(?:地点|位置|场所)[：:]([^，。！？]+)/);
      const timeMatch = text.match(/(?:在|于|时间|日期)[：:]?(\d{1,2}月\d{1,2}日|\d{1,2}日|\d{1,2}:\d{2}|\d{1,2}点)/) ||
        text.match(/(?:明天|今天|后天|下周|下个月)/);

      const fallbackStruct = {
        location: locationMatch ? locationMatch[1].trim() : '未指定地点',
        time: timeMatch ? timeMatch[1].trim() : '未指定时间',
        content: text
      };

      setParsedJson(fallbackStruct);
      return fallbackStruct;
    }
  };

  const saveStructuredNote = async (aiStruct: AIStruct) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('用户未登录');

      const noteData = {
        user_id: user.id,
        title: `AI生成笔记 - ${new Date().toLocaleString()}`,
        content: aiStruct.content,
        date: aiStruct.time,
        ai_struct: aiStruct
      };

      const { data, error } = await supabase
        .from('notes')
        .insert(noteData)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('保存笔记失败:', error);
      throw error;
    }
  };

  const handleSend = async () => {
    if (!input.trim() || loading || streaming) return;

    const userMessage: AIMessage = {
      id: Date.now().toString(),
      content: input.trim(),
      isUser: true,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);
    setParsedJson(null);

    // 创建流式消息占位
    const streamMessageId = (Date.now() + 1).toString();
    const streamMessage: AIMessage = {
      id: streamMessageId,
      content: '',
      isUser: false,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, streamMessage]);

    try {
      // 流式解析用户输入
      const aiStruct = await parseNaturalLanguageStream(input, streamMessageId);

      // 保存结构化笔记
      const savedNote = await saveStructuredNote(aiStruct);
      setLastGeneratedNote(savedNote);

      // 更新流式消息为最终结果
      setMessages(prev => prev.map(msg =>
        msg.id === streamMessageId
          ? { ...msg, content: `✅ 已成功解析并保存您的笔记！\n\n📋 结构化信息：\n📍 地点：${aiStruct.location}\n⏰ 时间：${aiStruct.time}\n📝 内容：${aiStruct.content}\n\n笔记已保存到您的记事本中。` }
          : msg
      ));
    } catch (error) {
      const errorMessage: AIMessage = {
        id: (Date.now() + 1).toString(),
        content: '❌ 抱歉，处理您的请求时出现了问题。请稍后重试。',
        isUser: false,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
      // setCurrentStream('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // 复制JSON到剪贴板
  const copyJsonToClipboard = async () => {
    if (!parsedJson) return;

    try {
      await navigator.clipboard.writeText(JSON.stringify(parsedJson, null, 2));
      // 可以添加一个Toast提示
    } catch (error) {
      console.error('复制失败:', error);
    }
  };

  return (
    <Card className="glass-card h-full flex flex-col">
      <CardHeader className="glass-header">
        <CardTitle className="flex items-center gap-2">
          <Bot className="w-5 h-5" />
          AI智能助手
        </CardTitle>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col p-0 justify-between">
        <div className="flex-1 p-4 overflow-y-auto">

          {loading && !streaming && (
            <div className="flex justify-start">
              <div className="bg-white/10 text-gray rounded-2xl rounded-bl-none p-3">
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  正在处理您的请求...
                </div>
              </div>
            </div>
          )}
          {messages.length === 0 && !streaming ? (
            <div className="text-center text-gray-500 py-8">
              <Bot className="w-12 h-12 mx-auto mb-4 text-black-400" />
              <p>告诉我您想记录的事情，我会帮您整理成结构化笔记</p>
              <p className="text-sm mt-2">例如："明天下午3点在会议室参加项目会议"</p>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map(message => (
                <div
                  key={message.id}
                  className={`flex ${message.isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl p-3 ${message.isUser
                      ? 'bg-blue-500/20 text-blue-400 rounded-br-none'
                      : 'bg-white/10 text-gray rounded-bl-none'
                      }`}
                  >
                    {!message.isUser && message.content.includes('🔍') && (
                      <div className="flex items-center gap-2 mb-2">
                        <Bot className="w-4 h-4" />
                        <span className="text-sm font-medium">AI助手</span>
                        {streaming && <Loader2 className="w-3 h-3 animate-spin" />}
                      </div>
                    )}
                    {!message.isUser && (
                      <>
                        {/* DeepSeek思考过程显示 */}
                        {currentStream && (
                          <div className="flex justify-start">
                            <div className="bg-gray-100/80 text-gray-800 rounded-2xl rounded-bl-none p-3 max-w-[80%]">
                              <div className="flex items-center gap-2 mb-2">
                                <Bot className="w-4 h-4 text-blue-600" />
                                <span className="text-sm font-medium text-gray-700">{streaming && '思考中'}</span>
                                {streaming && <Loader2 className="w-3 h-3 animate-spin text-blue-600" />}
                              </div>
                              <div className="bg-white/60 p-3 rounded text-sm border-l-4 border-blue-500">
                                <div className="text-blue-600 text-xs font-medium mb-1">推理过程：</div>
                                <div className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                                  {currentStream}
                                  <span className="inline-block w-1 h-4 bg-blue-500 ml-1 animate-pulse"></span>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* JSON展示 */}
                        {parsedJson && !streaming && (
                          <div className="flex justify-start">
                            <div className="bg-green-500/10 text-gray rounded-2xl rounded-bl-none p-3 max-w-[80%]">
                              <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-2">
                                  <Code className="w-4 h-4" />
                                  <span className="text-sm font-medium">解析结果</span>
                                </div>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={copyJsonToClipboard}
                                  className="h-6 px-2 text-xs"
                                >
                                  <Copy className="w-3 h-3 mr-1" />
                                  复制
                                </Button>
                              </div>
                              <div className="bg-black/20 p-3 rounded text-sm font-mono whitespace-pre-wrap overflow-x-auto">
                                {JSON.stringify(parsedJson, null, 2)}
                              </div>
                            </div>
                          </div>
                        )}
                      </>
                    )}
                    <div className="whitespace-pre-wrap">{message.content}</div>
                    <div className="text-xs opacity-70 mt-1">
                      {message.timestamp.toLocaleTimeString()}
                    </div>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        <div className="p-4 border-t border-white/10">
          <div className="flex gap-2">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="告诉我您想记录的事情..."
              className="flex-1 glass-input resize-none"
              rows={2}
            />  
            <Button
              onClick={handleSend}  
              disabled={!input.trim() || loading}
              className="glass-button self-end"
              size="icon"
            >
              {loading ? <Loader2 className="w-12 h-12 animate-spin" /> : <Send className="w-12 h-12" />}
            </Button>
          </div>
        </div>

        {lastGeneratedNote && (
          <div className="p-4 border-t border-white/10 bg-green-500/10">
            <div className="flex items-center gap-2 text-green-400">
              <CheckCircle className="w-4 h-4" />
              <span className="text-sm">最新生成的笔记已保存</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}