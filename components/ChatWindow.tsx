import React, { forwardRef, useState } from 'react';
import type { User, ChatMessage, ImageContent, LyricsContent, MultimodalUserContent, UserFileContent, VideoContent } from '../types';
import ImageSlider from './ImageSlider';
import LyricsDisplay from './LyricsDisplay';
import CodeBlock from './CodeBlock';
import MessageAvatar from './MessageAvatar';
import MemoryConfirmationPrompt from './MemoryConfirmationPrompt';
import VideoDisplay from './VideoDisplay';
import Avatar from './Avatar';
import MapWidget from './MapWidget';
import { renderSimpleMarkdown } from '../utils/markdownRenderer';

interface ChatWindowProps {
  messages: ChatMessage[];
  onImageClick: (url: string) => void;
  memoryConfirmation: { fact: string; messageId: string } | null;
  onConfirmMemory: () => void;
  onRejectMemory: () => void;
  onRegenerate: () => void;
  isLoading: boolean;
  isStreaming: boolean;
  currentUser: User;
  onSuggestionClick?: (prompt: string) => void;
}

const CopyButton: React.FC<{ textToCopy: string }> = ({ textToCopy }) => {
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = () => {
    if (isCopied) return;
    navigator.clipboard.writeText(textToCopy).then(() => {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    });
  };

  return (
    <button
      onClick={handleCopy}
      className="w-7 h-7 rounded-full bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-gray-500 dark:text-gray-400 flex items-center justify-center transition-all duration-200 hover:text-black dark:hover:text-white focus:outline-none"
      title={isCopied ? "Copied!" : "Copy to clipboard"}
    >
      {isCopied ? (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 text-green-500 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      ) : (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
        </svg>
      )}
    </button>
  );
};

const getCopyableText = (msg: ChatMessage): string | null => {
  switch (msg.type) {
    case 'text':
    case 'live-user':
    case 'live-ai':
      return msg.content as string;
    case 'lyrics':
      const lyrics = msg.content as LyricsContent;
      return `"${lyrics.title}" by ${lyrics.artist}\n\n${lyrics.lyrics}`;
    default:
      return null;
  }
};

const ImageLoadingSkeleton: React.FC<{ prompt: string }> = ({ prompt }) => (
    <div className="w-full max-w-sm">
        <div className="aspect-square w-full bg-black/5 dark:bg-white/5 rounded-2xl flex items-center justify-center p-4 border border-black/10 dark:border-white/10">
            <div className="w-full h-full border border-dashed border-gray-400/50 dark:border-white/20 rounded-xl flex items-center justify-center animate-pulse">
                <svg className="w-10 h-10 text-gray-400 dark:text-white/30" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
            </div>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 italic px-1">Generating image: "{prompt}"</p>
    </div>
);

const EmptyState: React.FC<{ onSuggestionClick?: (prompt: string) => void, userName: string }> = ({ onSuggestionClick, userName }) => {
    const suggestions = [
        { label: "Creative Writing", prompt: "Write a short cyberpunk story about a rogue AI.", icon: "✍️", color: "bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-300", shadow: "shadow-purple-500/20 hover:shadow-purple-500/40" },
        { label: "Code Assistant", prompt: "Write a Python script to scrape a website using BeautifulSoup.", icon: "💻", color: "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-300", shadow: "shadow-blue-500/20 hover:shadow-blue-500/40" },
        { label: "Image Generation", prompt: "Generate a futuristic cityscape with neon lights.", icon: "🎨", color: "bg-pink-100 text-pink-600 dark:bg-pink-900/30 dark:text-pink-300", shadow: "shadow-pink-500/20 hover:shadow-pink-500/40" },
        { label: "Video Generation", prompt: "Generate a cinematic video of a futuristic cyberpunk city with neon lights and flying cars.", icon: "🎥", color: "bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-300", shadow: "shadow-orange-500/20 hover:shadow-orange-500/40" },
        { label: "Complex Analysis", prompt: "Explain the concept of Quantum Entanglement to a 5-year-old.", icon: "🧠", color: "bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-300", shadow: "shadow-green-500/20 hover:shadow-green-500/40" }
    ];

    return (
        <div className="h-full flex flex-col items-center justify-center p-8 text-center animate-scale-in">
             <div className="w-24 h-24 rounded-full bg-white dark:bg-white/5 shadow-2xl shadow-blue-500/20 dark:shadow-none flex items-center justify-center mb-6 border border-white/50 backdrop-blur-xl">
                <svg className="w-10 h-10 text-gray-800 dark:text-white/80" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM12 6C13.66 6 15 7.34 15 9C15 10.66 13.66 12 12 12C10.34 12 9 10.66 9 9C9 7.34 10.34 6 12 6ZM12 20.2C9.5 20.2 7.29 18.92 6 16.98C6.03 14.99 10 13.9 12 13.9C13.99 13.9 17.97 14.99 18 16.98C16.71 18.92 14.5 20.2 12 20.2Z" fill="currentColor"/>
                </svg>
             </div>
             <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2 tracking-tight drop-shadow-sm">Hello, {userName}</h2>
             <p className="text-gray-500 dark:text-white/50 max-w-md mb-10 text-sm font-medium">I'm Jiam. How can I assist you today?</p>
             
             <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-2xl">
                {suggestions.map((s, idx) => (
                    <button 
                        key={idx}
                        onClick={() => onSuggestionClick?.(s.prompt)}
                        className={`
                            flex items-center gap-4 p-4 rounded-2xl 
                            bg-white/60 dark:bg-white/5 
                            backdrop-blur-md border border-white/50 dark:border-white/5 
                            text-left group transition-all duration-300
                            hover:scale-[1.02] hover:bg-white/80 dark:hover:bg-white/10
                            shadow-sm ${s.shadow}
                        `}
                    >
                        <span className={`text-xl p-2 rounded-lg ${s.color} transition-transform group-hover:scale-110`}>{s.icon}</span>
                        <div>
                            <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200">{s.label}</h3>
                            <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{s.prompt}</p>
                        </div>
                    </button>
                ))}
             </div>
        </div>
    )
}

const ChatWindow = forwardRef<HTMLDivElement, ChatWindowProps>(({ messages, onImageClick, memoryConfirmation, onConfirmMemory, onRejectMemory, onRegenerate, isLoading, isStreaming, currentUser, onSuggestionClick }, ref) => {
    const lastMessage = messages.length > 0 ? messages[messages.length - 1] : null;
    const isLastMessageFromJiam = lastMessage?.sender === 'jiam';
    const displayMessages = messages.filter(m => m.id !== 'welcome-guest' && m.id !== 'welcome-back' && m.id !== 'new-chat-welcome');

    if (displayMessages.length === 0 && !isLoading && !messages.find(m => m.type === 'multimodal-user' || m.type === 'file-user')) {
        return <EmptyState onSuggestionClick={onSuggestionClick} userName={currentUser.displayName || currentUser.username} />;
    }

  return (
    <div ref={ref} id="chat-window" className="space-y-6 pb-4">
      {messages.map((msg, index) => {
        const isThisTheLastMessageFromJiam = isLastMessageFromJiam && index === messages.length - 1;
        return (
            <React.Fragment key={msg.id}>
              <MessageBubble 
                message={msg} 
                onImageClick={onImageClick} 
                onRegenerate={onRegenerate}
                isLastMessageFromJiam={isThisTheLastMessageFromJiam}
                isLoading={isLoading}
                isStreaming={isStreaming}
                currentUser={currentUser}
              />
              {memoryConfirmation && memoryConfirmation.messageId === msg.id && (
                <MemoryConfirmationPrompt
                  fact={memoryConfirmation.fact}
                  onConfirm={onConfirmMemory}
                  onReject={onRejectMemory}
                />
              )}
            </React.Fragment>
        );
      })}
    </div>
  );
});

const SearchSources: React.FC<{ sources: { uri: string; title: string }[] }> = ({ sources }) => {
  if (!sources || sources.length === 0) return null;
  
  const webSources = sources.filter(s => !s.uri.includes('google.com/maps') && !s.uri.includes('maps.google.com'));

  if (webSources.length === 0) return null;

  return (
    <div className="mt-3 pt-3 border-t border-black/5 dark:border-white/10">
      <div className="flex items-center gap-2 mb-2">
          <div className="w-1.5 h-1.5 rounded-full bg-blue-500 dark:bg-blue-400"></div>
          <h4 className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest">Sources</h4>
      </div>
      <div className="flex flex-wrap gap-2">
        {webSources.slice(0, 3).map((source, index) => (
          <a
            key={index}
            href={source.uri}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 bg-white/50 dark:bg-white/5 border border-black/5 dark:border-white/5 p-1.5 px-3 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-all text-xs text-gray-600 dark:text-gray-300 hover:text-black dark:hover:text-white"
          >
             <span className="truncate max-w-[150px]">{new URL(source.uri).hostname.replace('www.', '')}</span>
          </a>
        ))}
      </div>
    </div>
  );
};

interface MessageBubbleProps {
    message: ChatMessage;
    onImageClick: (url: string) => void;
    onRegenerate: () => void;
    isLastMessageFromJiam: boolean;
    isLoading: boolean;
    isStreaming: boolean;
    currentUser: User;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message, onImageClick, onRegenerate, isLastMessageFromJiam, isLoading, isStreaming, currentUser }) => {
  const isUser = message.sender === 'user';
  const textToCopy = getCopyableText(message);
  
  // Premium Bubble Styles
  const bubbleStyles = isUser
    ? 'bubble-user rounded-[22px] rounded-br-sm'
    : 'bubble-ai rounded-[22px] rounded-bl-sm';

  if (message.type === 'system' || message.type === 'broadcast') {
    return (
      <div className="self-center text-center w-full my-4 animate-fade-in">
        <div className="inline-block max-w-[90%] font-medium text-gray-600 dark:text-white/60 px-4 py-2 text-xs bg-white/40 dark:bg-black/20 rounded-full backdrop-blur-md shadow-sm border border-white/20 dark:border-white/5">
          {message.content as string}
        </div>
      </div>
    );
  }
  
  const renderTextContent = (content: string, isLive: boolean) => {
    const isLastMessage = isLastMessageFromJiam && isStreaming;
    if (isLive) {
      return (
        <div className="flex items-center gap-3">
            <div className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
            </div>
            <p className="whitespace-pre-wrap break-words italic text-gray-800 dark:text-white/80 font-light">
                {content}
            </p>
        </div>
      )
    }

    if (!content.trim()) return null;

    const codeBlockRegex = /```(\w*)\n([\s\S]+?)\n```/g;
    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = codeBlockRegex.exec(content)) !== null) {
      if (match.index > lastIndex) {
        parts.push({ type: 'text', content: content.substring(lastIndex, match.index) });
      }
      parts.push({
        type: 'code',
        language: match[1] || 'text',
        content: match[2].trim(),
      });
      lastIndex = codeBlockRegex.lastIndex;
    }

    if (lastIndex < content.length) {
      parts.push({ type: 'text', content: content.substring(lastIndex) });
    }

    return (
      <div className="flex flex-col gap-3 leading-relaxed text-[0.95rem] md:text-[1rem] tracking-wide font-normal">
        {parts.map((part, index) => {
          if (part.type === 'text' && part.content.trim()) {
              const htmlContent = renderSimpleMarkdown(part.content);
              return <div key={index} className="whitespace-pre-wrap break-words markdown-content" dangerouslySetInnerHTML={{ __html: htmlContent }} />;
          }
          if (part.type === 'code') {
            return <CodeBlock key={index} language={part.language} code={part.content} />;
          }
          return null;
        })}
      </div>
    );
  };

  const renderContent = () => {
      switch (message.type) {
        case 'text': return renderTextContent(message.content as string, false);
        case 'live-user':
        case 'live-ai': return renderTextContent(message.content as string, true);
        case 'image': return <ImageSlider images={(message.content as { images: ImageContent[] }).images} onImageClick={onImageClick} />;
        case 'image-loading':
          const loadingContent = message.content as { prompt: string };
          return <ImageLoadingSkeleton prompt={loadingContent.prompt} />;
        case 'lyrics': return <LyricsDisplay data={message.content as LyricsContent} />;
        case 'video': return <VideoDisplay data={message.content as VideoContent} />;
        case 'multimodal-user':
          const content = message.content as MultimodalUserContent;
          return (
            <div className="flex flex-col gap-3">
              <img src={content.imageUrl} alt="User upload" className="max-w-xs rounded-xl object-cover border border-white/20 shadow-sm" />
              {content.text && <p className="whitespace-pre-wrap break-words">{content.text}</p>}
            </div>
          );
        case 'file-user':
          const fileContent = message.content as UserFileContent;
          return (
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3 bg-black/5 dark:bg-white/10 px-4 py-3 rounded-xl border border-black/5 dark:border-white/5">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-700 dark:text-white flex-shrink-0" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" /></svg>
                  <span className="font-semibold truncate text-sm">{fileContent.file.name}</span>
              </div>
              {fileContent.text && <p className="whitespace-pre-wrap break-words">{fileContent.text}</p>}
            </div>
          );
        default: return null;
      }
  };


  return (
    <div className={`group flex items-end gap-3 ${isUser ? 'justify-end animate-fade-in' : 'justify-start animate-ai-pop'}`}>
      {!isUser && (
         <div className="flex-shrink-0 mb-1">
            <MessageAvatar />
         </div>
      )}
      
      <div className={`relative px-5 py-3.5 max-w-[85%] sm:max-w-[75%] w-fit transition-all duration-300 ${bubbleStyles} ${(message.type === 'image' || message.type === 'image-loading') ? '!bg-transparent !border-none !shadow-none !p-0' : ''}`}>
        
        {renderContent()}
        
        {/* Grounding and Maps Widgets */}
        {message.groundingMetadata && message.groundingMetadata.length > 0 && (
          <>
             <MapWidget sources={message.groundingMetadata} />
             <SearchSources sources={message.groundingMetadata} />
          </>
        )}
      </div>

      {isUser && (
        <div className="flex-shrink-0 self-end mb-1">
            <Avatar avatarId={currentUser.avatar} className="w-8 h-8 rounded-full shadow-sm border border-white/20" />
        </div>
      )}

      {!isUser && (
        <div className="self-center flex-shrink-0 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-[-5px] group-hover:translate-x-0">
            {textToCopy && message.type !== 'live-ai' && <CopyButton textToCopy={textToCopy} />}
            {isLastMessageFromJiam && !isLoading && !isStreaming && (
                <button 
                    onClick={onRegenerate}
                    className="w-7 h-7 rounded-full bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-gray-500 dark:text-gray-400 flex items-center justify-center transition-all duration-200 hover:text-black dark:hover:text-white focus:outline-none"
                    title="Regenerate"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h5M20 20v-5h-5M4 4l16 16" />
                    </svg>
                </button>
            )}
        </div>
      )}
    </div>
  );
};

export default ChatWindow;