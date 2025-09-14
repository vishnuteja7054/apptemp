import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Download, Upload, RotateCcw, Eye, EyeOff, Move } from 'lucide-react';
import { Button } from './ui/button';
import { Slider } from './ui/slider';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card } from './ui/card';
import { Separator } from './ui/separator';
import { Switch } from './ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import html2canvas from 'html2canvas';

const ASPECT_RATIOS = {
  '9:16': { width: 405, height: 720, label: 'Stories (9:16)' },
  '1:1': { width: 720, height: 720, label: 'Square (1:1)' },
  '16:9': { width: 720, height: 405, label: 'Landscape (16:9)' }
};

const DEFAULT_STATE = {
  aspectRatio: '9:16',
  backgroundImage: null,
  backgroundPosition: { x: 50, y: 50 },
  overlay: {
    color: '#000000',
    opacity: 60,
    gradient: false
  },
  headline: {
    text: "AMAZON BACKS 'NETFLIX OF AI'",
    fontSize: 42,
    fontWeight: 800,
    lineHeight: 1.1,
    letterSpacing: -0.02,
    textAlign: 'center',
    uppercase: true,
    dropShadow: true,
    outline: 0,
    position: { x: 50, y: 70 }
  },
  subheadline: {
    text: "SHOWRUNNER LETS YOU GENERATE PLAYABLE ANIMATED TV SHOWS FROM TEXT PROMPTS",
    fontSize: 16,
    fontWeight: 400,
    lineHeight: 1.4,
    letterSpacing: 0,
    textAlign: 'center',
    uppercase: false,
    dropShadow: false,
    outline: 0,
    position: { x: 50, y: 82 }
  },
  logo: {
    image: null,
    size: 80,
    opacity: 100,
    position: { x: 50, y: 92 },
    lockToBottom: true
  },
  footerText: "SWIPE FOR MORE",
  showGuides: false
};

const PRESET_TEMPLATES = {
  elonMusk: {
    name: "Elon Musk Style",
    overlay: { color: '#000000', opacity: 75, gradient: false },
    headline: {
      text: "THIS IS WHAT ELON MUSK COULD BUY WITH HIS",
      fontSize: 44,
      fontWeight: 900,
      lineHeight: 1.0,
      letterSpacing: -0.01,
      textAlign: 'center',
      uppercase: true,
      dropShadow: true,
      outline: 0,
      position: { x: 50, y: 72 }
    },
    subheadline: {
      text: "$420.2 BILLION NET WORTH",
      fontSize: 32,
      fontWeight: 800,
      lineHeight: 1.1,
      letterSpacing: -0.01,
      textAlign: 'center',
      uppercase: true,
      dropShadow: true,
      outline: 0,
      position: { x: 50, y: 84 }
    },
    footerText: "Wealth"
  },
  asapRocky: {
    name: "ASAP Rocky Style",
    overlay: { color: '#000000', opacity: 70, gradient: true },
    headline: {
      text: "ASAP ROCKY'S CUSTOM MERCEDES-BENZ 190E",
      fontSize: 38,
      fontWeight: 800,
      lineHeight: 1.1,
      letterSpacing: -0.02,
      textAlign: 'center',
      uppercase: true,
      dropShadow: true,
      outline: 0,
      position: { x: 50, y: 78 }
    },
    subheadline: {
      text: "LOOKS INSANE",
      fontSize: 28,
      fontWeight: 900,
      lineHeight: 1.0,
      letterSpacing: 0,
      textAlign: 'center',
      uppercase: true,
      dropShadow: true,
      outline: 0,
      position: { x: 50, y: 88 }
    },
    footerText: ""
  },
  healthTip: {
    name: "Health Tip Style",
    overlay: { color: '#1a1a1a', opacity: 65, gradient: false },
    headline: {
      text: "ONE 'LAZY DAY' A WEEK CAN CUT STRESS, LOWER BLOOD PRESSURE,",
      fontSize: 32,
      fontWeight: 700,
      lineHeight: 1.2,
      letterSpacing: -0.01,
      textAlign: 'center',
      uppercase: true,
      dropShadow: true,
      outline: 0,
      position: { x: 50, y: 78 }
    },
    subheadline: {
      text: "AND HELP YOU LIVE LONGER",
      fontSize: 28,
      fontWeight: 700,
      lineHeight: 1.2,
      letterSpacing: -0.01,
      textAlign: 'center',
      uppercase: true,
      dropShadow: true,
      outline: 0,
      position: { x: 50, y: 88 }
    },
    footerText: "Health"
  },
  discord: {
    name: "Discord Success Style",
    overlay: { color: '#000000', opacity: 68, gradient: false },
    headline: {
      text: "THIS GAMER WAS PISSED OFF TALKING TO FRIENDS, SO HE BUILT A SIMPLE",
      fontSize: 36,
      fontWeight: 800,
      lineHeight: 1.1,
      letterSpacing: -0.02,
      textAlign: 'center',
      uppercase: true,
      dropShadow: true,
      outline: 0,
      position: { x: 50, y: 72 }
    },
    subheadline: {
      text: "SOLUTION THAT BECAME A $15 BILLION COMPANY",
      fontSize: 24,
      fontWeight: 700,
      lineHeight: 1.2,
      letterSpacing: -0.01,
      textAlign: 'center',
      uppercase: true,
      dropShadow: true,
      outline: 0,
      position: { x: 50, y: 85 }
    },
    footerText: "SWIPE"
  }
};

export default function CoverEditor() {
  const [state, setState] = useState(() => {
    const saved = localStorage.getItem('coverEditorState');
    return saved ? { ...DEFAULT_STATE, ...JSON.parse(saved) } : DEFAULT_STATE;
  });
  
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const logoInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(null);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // Auto-save to localStorage
  useEffect(() => {
    localStorage.setItem('coverEditorState', JSON.stringify(state));
  }, [state]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case 'e':
          case 'E':
            e.preventDefault();
            exportImage();
            break;
          case 'g':
          case 'G':
            e.preventDefault();
            setState(prev => ({ ...prev, showGuides: !prev.showGuides }));
            break;
        }
      }
      
      if (e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
        switch (e.key) {
          case 'ArrowUp':
            e.preventDefault();
            setState(prev => ({
              ...prev,
              headline: { ...prev.headline, fontSize: Math.min(prev.headline.fontSize + 2, 100) }
            }));
            break;
          case 'ArrowDown':
            e.preventDefault();
            setState(prev => ({
              ...prev,
              headline: { ...prev.headline, fontSize: Math.max(prev.headline.fontSize - 2, 12) }
            }));
            break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, []);

  const updateState = useCallback((path, value) => {
    setState(prev => {
      const newState = { ...prev };
      const keys = path.split('.');
      let current = newState;
      
      for (let i = 0; i < keys.length - 1; i++) {
        current[keys[i]] = { ...current[keys[i]] };
        current = current[keys[i]];
      }
      
      current[keys[keys.length - 1]] = value;
      return newState;
    });
  }, []);

  const handleImageUpload = useCallback((e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        updateState('backgroundImage', e.target.result);
      };
      reader.readAsDataURL(file);
    }
  }, [updateState]);

  const handleLogoUpload = useCallback((e) => {
    const file = e.target.files[0];
    if (file && (file.type.startsWith('image/') || file.type === 'image/svg+xml')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        updateState('logo.image', e.target.result);
      };
      reader.readAsDataURL(file);
    }
  }, [updateState]);

  const handleDragStart = useCallback((e, element) => {
    setIsDragging(element);
    const rect = canvasRef.current.getBoundingClientRect();
    setDragStart({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
  }, []);

  const handleDragMove = useCallback((e) => {
    if (!isDragging || !canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    // Snap to center
    const snapX = Math.abs(x - 50) < 2 ? 50 : x;
    const snapY = Math.abs(y - 50) < 2 ? 50 : y;

    updateState(`${isDragging}.position`, { 
      x: Math.max(10, Math.min(90, snapX)), 
      y: Math.max(10, Math.min(90, snapY)) 
    });
  }, [isDragging, updateState]);

  const handleDragEnd = useCallback(() => {
    setIsDragging(null);
  }, []);

  const exportImage = useCallback(async () => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const aspectRatio = ASPECT_RATIOS[state.aspectRatio];
    
    try {
      const canvasElement = await html2canvas(canvas, {
        width: aspectRatio.width * 3, // 3x for better quality
        height: aspectRatio.height * 3,
        scale: 3,
        useCORS: true,
        backgroundColor: null
      });

      const link = document.createElement('a');
      link.download = `cover-${Date.now()}.png`;
      link.href = canvasElement.toDataURL('image/png');
      link.click();
    } catch (error) {
      console.error('Export failed:', error);
    }
  }, [state.aspectRatio]);

  const applyPreset = useCallback((presetKey = null) => {
    if (!presetKey) {
      // Default preset
      setState(prev => ({
        ...prev,
        overlay: { color: '#000000', opacity: 65, gradient: false },
        headline: {
          ...prev.headline,
          fontSize: 44,
          fontWeight: 800,
          position: { x: 50, y: 72 },
          dropShadow: true,
          uppercase: true
        },
        subheadline: {
          ...prev.subheadline,
          fontSize: 14,
          position: { x: 50, y: 84 }
        },
        logo: {
          ...prev.logo,
          position: { x: 50, y: 94 },
          size: 60
        }
      }));
      return;
    }

    const preset = PRESET_TEMPLATES[presetKey];
    if (!preset) return;

    setState(prev => ({
      ...prev,
      overlay: preset.overlay,
      headline: {
        ...prev.headline,
        ...preset.headline
      },
      subheadline: {
        ...prev.subheadline,
        ...preset.subheadline
      },
      footerText: preset.footerText
    }));
  }, []);

  const resetEditor = useCallback(() => {
    setState(DEFAULT_STATE);
    localStorage.removeItem('coverEditorState');
  }, []);

  const currentAspectRatio = ASPECT_RATIOS[state.aspectRatio];

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Canvas Area */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="relative">
          {/* Canvas */}
          <div
            ref={canvasRef}
            className="relative bg-white shadow-2xl rounded-lg overflow-hidden cursor-move"
            style={{
              width: currentAspectRatio.width,
              height: currentAspectRatio.height,
              aspectRatio: `${currentAspectRatio.width}/${currentAspectRatio.height}`
            }}
            onMouseMove={handleDragMove}
            onMouseUp={handleDragEnd}
            onMouseLeave={handleDragEnd}
          >
            {/* Background Image */}
            {state.backgroundImage && (
              <div
                className="absolute inset-0 bg-cover bg-center transition-all duration-300"
                style={{
                  backgroundImage: `url(${state.backgroundImage})`,
                  backgroundPosition: `${state.backgroundPosition.x}% ${state.backgroundPosition.y}%`
                }}
              />
            )}

            {/* Overlay */}
            <div
              className="absolute inset-0 transition-all duration-300"
              style={{
                background: state.overlay.gradient
                  ? `linear-gradient(to bottom, ${state.overlay.color}${Math.round(state.overlay.opacity * 2.55).toString(16).padStart(2, '0')}, transparent)`
                  : `${state.overlay.color}${Math.round(state.overlay.opacity * 2.55).toString(16).padStart(2, '0')}`
              }}
            />

            {/* Safe Area Guides */}
            {state.showGuides && (
              <>
                <div className="absolute inset-0 border-2 border-dashed border-blue-500 opacity-50" />
                <div className="absolute left-4 right-4 top-4 bottom-4 border border-dashed border-green-500 opacity-50" />
                <div className="absolute left-1/2 top-0 bottom-0 w-px bg-red-500 opacity-50 transform -translate-x-px" />
                <div className="absolute top-1/2 left-0 right-0 h-px bg-red-500 opacity-50 transform -translate-y-px" />
              </>
            )}

            {/* Headline */}
            <div
              className="absolute cursor-move select-none"
              style={{
                left: `${state.headline.position.x}%`,
                top: `${state.headline.position.y}%`,
                transform: 'translate(-50%, -50%)',
                width: '90%'
              }}
              onMouseDown={(e) => handleDragStart(e, 'headline')}
            >
              <h1
                className="text-white transition-all duration-200"
                style={{
                  fontSize: `${state.headline.fontSize}px`,
                  fontWeight: state.headline.fontWeight,
                  lineHeight: state.headline.lineHeight,
                  letterSpacing: `${state.headline.letterSpacing}em`,
                  textAlign: state.headline.textAlign,
                  textTransform: state.headline.uppercase ? 'uppercase' : 'none',
                  textShadow: state.headline.dropShadow ? '2px 2px 8px rgba(0,0,0,0.9), 0px 0px 16px rgba(0,0,0,0.7)' : 'none',
                  WebkitTextStroke: state.headline.outline > 0 ? `${state.headline.outline}px white` : 'none',
                  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", "Oxygen", "Ubuntu", "Cantarell", "Fira Sans", "Droid Sans", "Helvetica Neue", sans-serif'
                }}
              >
                {state.headline.text}
              </h1>
            </div>

            {/* Subheadline */}
            <div
              className="absolute cursor-move select-none"
              style={{
                left: `${state.subheadline.position.x}%`,
                top: `${state.subheadline.position.y}%`,
                transform: 'translate(-50%, -50%)',
                width: '85%'
              }}
              onMouseDown={(e) => handleDragStart(e, 'subheadline')}
            >
              <p
                className="text-white transition-all duration-200"
                style={{
                  fontSize: `${state.subheadline.fontSize}px`,
                  fontWeight: state.subheadline.fontWeight,
                  lineHeight: state.subheadline.lineHeight,
                  letterSpacing: `${state.subheadline.letterSpacing}em`,
                  textAlign: state.subheadline.textAlign,
                  textTransform: state.subheadline.uppercase ? 'uppercase' : 'none',
                  textShadow: state.subheadline.dropShadow ? '1px 1px 4px rgba(0,0,0,0.8), 0px 0px 8px rgba(0,0,0,0.6)' : 'none',
                  WebkitTextStroke: state.subheadline.outline > 0 ? `${state.subheadline.outline}px white` : 'none',
                  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", "Oxygen", "Ubuntu", "Cantarell", "Fira Sans", "Droid Sans", "Helvetica Neue", sans-serif'
                }}
              >
                {state.subheadline.text}
              </p>
            </div>

            {/* Footer Text */}
            {state.footerText && (
              <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2">
                <p className="text-white text-xs font-medium opacity-70 tracking-wider uppercase">
                  {state.footerText}
                </p>
              </div>
            )}

            {/* Logo */}
            {state.logo.image && (
              <div
                className="absolute cursor-move"
                style={{
                  left: `${state.logo.position.x}%`,
                  top: `${state.logo.position.y}%`,
                  transform: 'translate(-50%, -50%)',
                  opacity: state.logo.opacity / 100
                }}
                onMouseDown={(e) => handleDragStart(e, 'logo')}
              >
                <img
                  src={state.logo.image}
                  alt="Logo"
                  className="max-w-none transition-all duration-200"
                  style={{
                    width: `${state.logo.size}px`,
                    height: 'auto'
                  }}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Controls Panel */}
      <div className="w-80 bg-white shadow-xl p-6 overflow-y-auto">
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Cover Editor</h2>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => updateState('showGuides', !state.showGuides)}
              >
                {state.showGuides ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={exportImage}
              >
                <Download className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <Separator />

          {/* Aspect Ratio */}
          <div className="space-y-2">
            <Label>Canvas Size</Label>
            <Select value={state.aspectRatio} onValueChange={(value) => updateState('aspectRatio', value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(ASPECT_RATIOS).map(([key, ratio]) => (
                  <SelectItem key={key} value={key}>
                    {ratio.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Separator />

          <Tabs defaultValue="background" className="w-full">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="templates">Style</TabsTrigger>
              <TabsTrigger value="background">BG</TabsTrigger>
              <TabsTrigger value="text">Text</TabsTrigger>
              <TabsTrigger value="logo">Logo</TabsTrigger>
              <TabsTrigger value="actions">More</TabsTrigger>
            </TabsList>

            <TabsContent value="templates" className="space-y-4 mt-4">
              {/* Preset Templates */}
              <div className="space-y-3">
                <Label className="text-sm font-medium mb-2 block">Instagram Story Templates</Label>
                <div className="grid grid-cols-1 gap-2">
                  {Object.entries(PRESET_TEMPLATES).map(([key, preset]) => (
                    <Button
                      key={key}
                      variant="outline"
                      size="sm"
                      onClick={() => applyPreset(key)}
                      className="justify-start text-xs h-12 p-3"
                    >
                      <div className="text-left">
                        <div className="font-medium">{preset.name}</div>
                        <div className="text-gray-500 text-xs truncate">
                          {preset.headline.text.substring(0, 40)}...
                        </div>
                      </div>
                    </Button>
                  ))}
                </div>
              </div>

              <Separator />

              <div className="space-y-2">
                <Button onClick={() => applyPreset()} variant="outline" className="w-full">
                  Default Template
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="background" className="space-y-4 mt-4">
              {/* Background Image */}
              <div className="space-y-2">
                <Label>Background Image</Label>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-1"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Upload
                  </Button>
                  {state.backgroundImage && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => updateState('backgroundImage', null)}
                    >
                      Clear
                    </Button>
                  )}
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </div>

              {/* Background Position */}
              {state.backgroundImage && (
                <div className="space-y-2">
                  <Label>Background Position</Label>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label className="text-xs">X Position</Label>
                      <Slider
                        value={[state.backgroundPosition.x]}
                        onValueChange={([value]) => updateState('backgroundPosition.x', value)}
                        max={100}
                        step={1}
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Y Position</Label>
                      <Slider
                        value={[state.backgroundPosition.y]}
                        onValueChange={([value]) => updateState('backgroundPosition.y', value)}
                        max={100}
                        step={1}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Overlay */}
              <div className="space-y-3">
                <Label>Dark Overlay</Label>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label className="text-xs">Color</Label>
                    <Input
                      type="color"
                      value={state.overlay.color}
                      onChange={(e) => updateState('overlay.color', e.target.value)}
                      className="h-8"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Opacity ({state.overlay.opacity}%)</Label>
                    <Slider
                      value={[state.overlay.opacity]}
                      onValueChange={([value]) => updateState('overlay.opacity', value)}
                      max={100}
                      step={1}
                    />
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={state.overlay.gradient}
                    onCheckedChange={(checked) => updateState('overlay.gradient', checked)}
                  />
                  <Label>Gradient (top to bottom)</Label>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="text" className="space-y-4 mt-4">
              {/* Text Content */}
              <div className="space-y-3">
                <div>
                  <Label>Headline</Label>
                  <Input
                    value={state.headline.text}
                    onChange={(e) => updateState('headline.text', e.target.value)}
                    placeholder="Enter headline..."
                  />
                </div>
                <div>
                  <Label>Subheadline</Label>
                  <Input
                    value={state.subheadline.text}
                    onChange={(e) => updateState('subheadline.text', e.target.value)}
                    placeholder="Enter subheadline..."
                  />
                </div>
              </div>

              {/* Headline Controls */}
              <Card className="p-3">
                <Label className="text-sm font-medium mb-2 block">Headline Style</Label>
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label className="text-xs">Size ({state.headline.fontSize})</Label>
                      <Slider
                        value={[state.headline.fontSize]}
                        onValueChange={([value]) => updateState('headline.fontSize', value)}
                        min={12}
                        max={80}
                        step={1}
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Weight</Label>
                      <Select value={state.headline.fontWeight.toString()} onValueChange={(value) => updateState('headline.fontWeight', parseInt(value))}>
                        <SelectTrigger className="h-8">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="400">Regular</SelectItem>
                          <SelectItem value="600">Semibold</SelectItem>
                          <SelectItem value="700">Bold</SelectItem>
                          <SelectItem value="800">Extra Bold</SelectItem>
                          <SelectItem value="900">Black</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={state.headline.uppercase}
                        onCheckedChange={(checked) => updateState('headline.uppercase', checked)}
                      />
                      <Label className="text-xs">UPPERCASE</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={state.headline.dropShadow}
                        onCheckedChange={(checked) => updateState('headline.dropShadow', checked)}
                      />
                      <Label className="text-xs">Shadow</Label>
                    </div>
                  </div>
                </div>
              </Card>

              {/* Subheadline Controls */}
              <Card className="p-3">
                <Label className="text-sm font-medium mb-2 block">Subheadline Style</Label>
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label className="text-xs">Size ({state.subheadline.fontSize})</Label>
                      <Slider
                        value={[state.subheadline.fontSize]}
                        onValueChange={([value]) => updateState('subheadline.fontSize', value)}
                        min={10}
                        max={32}
                        step={1}
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Weight</Label>
                      <Select value={state.subheadline.fontWeight.toString()} onValueChange={(value) => updateState('subheadline.fontWeight', parseInt(value))}>
                        <SelectTrigger className="h-8">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="300">Light</SelectItem>
                          <SelectItem value="400">Regular</SelectItem>
                          <SelectItem value="500">Medium</SelectItem>
                          <SelectItem value="600">Semibold</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </Card>
            </TabsContent>

            <TabsContent value="logo" className="space-y-4 mt-4">
              {/* Logo Upload */}
              <div className="space-y-2">
                <Label>Logo Image</Label>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => logoInputRef.current?.click()}
                    className="flex-1"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Logo
                  </Button>
                  {state.logo.image && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => updateState('logo.image', null)}
                    >
                      Clear
                    </Button>
                  )}
                </div>
                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/*,.svg"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
              </div>

              {/* Logo Controls */}
              {state.logo.image && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label className="text-xs">Size ({state.logo.size}px)</Label>
                      <Slider
                        value={[state.logo.size]}
                        onValueChange={([value]) => updateState('logo.size', value)}
                        min={20}
                        max={200}
                        step={5}
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Opacity ({state.logo.opacity}%)</Label>
                      <Slider
                        value={[state.logo.opacity]}
                        onValueChange={([value]) => updateState('logo.opacity', value)}
                        max={100}
                        step={1}
                      />
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={state.logo.lockToBottom}
                      onCheckedChange={(checked) => updateState('logo.lockToBottom', checked)}
                    />
                    <Label className="text-xs">Lock to bottom center</Label>
                  </div>
                </div>
              )}

              {/* Footer Text */}
              <div className="space-y-2">
                <Label>Footer Text (optional)</Label>
                <Input
                  value={state.footerText}
                  onChange={(e) => updateState('footerText', e.target.value)}
                  placeholder="SWIPE FOR MORE"
                />
              </div>
            </TabsContent>

            <TabsContent value="actions" className="space-y-4 mt-4">
              {/* Style Templates */}
              <div className="space-y-3">
                <Label className="text-sm font-medium">Style Templates</Label>
                <div className="grid grid-cols-1 gap-2">
                  {Object.entries(PRESET_TEMPLATES).map(([key, preset]) => (
                    <Button
                      key={key}
                      variant="outline"
                      size="sm"
                      onClick={() => applyPreset(key)}
                      className="justify-start text-xs"
                    >
                      {preset.name}
                    </Button>
                  ))}
                </div>
              </div>

              <Separator />

              {/* Quick Actions */}
              <div className="space-y-3">
                <Button onClick={() => applyPreset()} className="w-full">
                  Apply Default Preset
                </Button>
                <Button variant="outline" onClick={exportImage} className="w-full">
                  <Download className="w-4 h-4 mr-2" />
                  Export PNG
                </Button>
                <Button variant="outline" onClick={resetEditor} className="w-full">
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Reset All
                </Button>
              </div>

              {/* Keyboard Shortcuts */}
              <Card className="p-3">
                <Label className="text-sm font-medium mb-2 block">Keyboard Shortcuts</Label>
                <div className="space-y-1 text-xs text-gray-600">
                  <div>↑/↓ - Adjust headline size</div>
                  <div>Ctrl+E - Export PNG</div>
                  <div>Ctrl+G - Toggle guides</div>
                  <div className="pt-1 border-t">
                    <div className="text-xs text-gray-500">Drag elements to move them</div>
                  </div>
                </div>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}