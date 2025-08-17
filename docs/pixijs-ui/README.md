# PixiJS UI Documentation

**@pixi/ui** - Commonly used UI components for PixiJS

## Overview

PixiJS UI is a comprehensive library containing commonly used UI components that are extensible and designed to be used in any PixiJS project. It provides a complete set of interactive elements including buttons, inputs, sliders, lists, and more, all optimized for PixiJS applications.

### Key Features

- **🎛️ Complete Component Library** - Buttons, inputs, sliders, checkboxes, progress bars, and more
- **🔧 Highly Extensible** - Components can be customized and extended for any project
- **🎨 Flexible Styling** - Support for graphics, sprites, and custom visual elements
- **⚡ Performance Optimized** - Built specifically for PixiJS with efficient rendering
- **📱 Touch and Mouse Support** - Full interaction support for all input methods
- **🎯 Event-Driven Architecture** - Signal-based event system for clean component communication
- **🧩 Modular Design** - Import only the components you need

### Version Compatibility

| PixiJS | PixiJS UI | Status |
|--------|-----------|--------|
| v8.x   | v2.x      | Current |
| v7.x   | v1.x      | Maintained |

**Note**: Requires PixiJS v7.1.1 or higher due to the `globalpointermove` event dependency.

## Installation

### NPM Installation
```bash
npm install @pixi/ui
```

### Import Components
```javascript
// No default export - import specific components
import { Button, Slider, Input, CheckBox } from '@pixi/ui'
```

## Core Components

### Button

Basic interactive button component with press events.

```javascript
import { Button } from '@pixi/ui'

const button = new Button()

// Connect to press event
button.onPress.connect(() => {
  console.log('Button pressed!')
})

// Configure button properties
button.enabled = true
button.view = myButtonSprite // Custom visual
```

#### Button Events
- `onPress` - Triggered when button is pressed and released
- `onDown` - Triggered when button is pressed down
- `onUp` - Triggered when button is released
- `onHover` - Triggered when mouse enters button
- `onOut` - Triggered when mouse leaves button
- `onUpOut` - Triggered when button is released outside

### FancyButton

Advanced button with multiple visual states and content support.

```javascript
import { FancyButton } from '@pixi/ui'

const fancyButton = new FancyButton({
  defaultView: defaultSprite,
  hoverView: hoverSprite,
  pressedView: pressedSprite,
  disabledView: disabledSprite,
  text: 'Click Me!',
  textOffset: { x: 0, y: -5 }
})

// Configure button states
fancyButton.iconView = iconSprite
fancyButton.padding = 10
fancyButton.anchor.set(0.5)

// Handle events
fancyButton.onPress.connect(() => {
  console.log('Fancy button pressed!')
})
```

#### FancyButton Properties
- `defaultView` - Default visual state
- `hoverView` - Visual when hovered
- `pressedView` - Visual when pressed
- `disabledView` - Visual when disabled
- `text` - Button text content
- `iconView` - Icon sprite
- `padding` - Internal padding
- `textOffset` - Text position offset

### Input

Text input component with keyboard support.

```javascript
import { Input } from '@pixi/ui'

const input = new Input({
  bg: inputBackground,
  textStyle: {
    fontFamily: 'Arial',
    fontSize: 16,
    fill: 0x000000
  },
  placeholder: 'Enter text...',
  maxLength: 50
})

// Handle input events
input.onChange.connect((value) => {
  console.log('Input changed:', value)
})

input.onEnter.connect((value) => {
  console.log('Enter pressed:', value)
})

// Set and get value
input.value = 'Initial text'
console.log(input.value)
```

#### Input Properties
- `value` - Current input value
- `placeholder` - Placeholder text
- `maxLength` - Maximum character limit
- `padding` - Internal padding
- `width/height` - Input dimensions

### CheckBox

Checkbox component with checked/unchecked states.

```javascript
import { CheckBox } from '@pixi/ui'

const checkbox = new CheckBox({
  style: {
    unchecked: uncheckedSprite,
    checked: checkedSprite
  },
  text: 'Enable feature',
  textOffset: { x: 30, y: 0 }
})

// Handle state changes
checkbox.onChange.connect((checked) => {
  console.log('Checkbox changed:', checked)
})

// Set checked state
checkbox.checked = true
```

### Slider

Slider component for numeric value selection.

```javascript
import { Slider } from '@pixi/ui'

const slider = new Slider({
  bg: sliderBackground,
  fill: sliderFill,
  slider: sliderHandle,
  min: 0,
  max: 100,
  value: 50
})

// Handle value changes
slider.onChange.connect((value) => {
  console.log('Slider value:', value)
})

slider.onUpdate.connect((value) => {
  console.log('Slider updating:', value)
})

// Configure slider
slider.step = 5 // Snap to increments
slider.width = 200
slider.height = 20
```

#### Slider Properties
- `min/max` - Value range
- `value` - Current value
- `step` - Value increment step
- `progress` - Normalized progress (0-1)

### DoubleSlider

Range slider with two handles for min/max selection.

```javascript
import { DoubleSlider } from '@pixi/ui'

const doubleSlider = new DoubleSlider({
  bg: sliderBackground,
  fill: sliderFill,
  slider1: handle1Sprite,
  slider2: handle2Sprite,
  min: 0,
  max: 100,
  value1: 25,
  value2: 75
})

doubleSlider.onChange.connect((value1, value2) => {
  console.log('Range:', value1, 'to', value2)
})
```

### ProgressBar

Progress indicator component.

```javascript
import { ProgressBar } from '@pixi/ui'

const progressBar = new ProgressBar({
  bg: progressBackground,
  fill: progressFill,
  progress: 0.5 // 50%
})

// Update progress
progressBar.progress = 0.75 // 75%

// Animate progress
const animateProgress = () => {
  progressBar.progress += 0.01
  if (progressBar.progress < 1) {
    requestAnimationFrame(animateProgress)
  }
}
animateProgress()
```

### CircularProgressBar

Circular progress indicator.

```javascript
import { CircularProgressBar } from '@pixi/ui'

const circularProgress = new CircularProgressBar({
  radius: 50,
  lineWidth: 8,
  fillColor: 0x00ff00,
  backgroundColor: 0x333333,
  progress: 0.3
})
```

### List

Scrollable list container for organizing items.

```javascript
import { List } from '@pixi/ui'

const list = new List({
  type: 'vertical', // or 'horizontal'
  elementsMargin: 10,
  vertPadding: 20,
  horPadding: 15
})

// Add items to list
for (let i = 0; i < 10; i++) {
  const item = new Container()
  // Configure item...
  list.addChild(item)
}

// Configure list layout
list.arrangeChildren()
```

#### List Properties
- `type` - 'vertical' or 'horizontal' layout
- `elementsMargin` - Spacing between items
- `padding` - Internal padding
- `maxWidth` - Maximum list width

### ScrollBox

Scrollable container with scroll bars.

```javascript
import { ScrollBox } from '@pixi/ui'

const scrollBox = new ScrollBox({
  width: 300,
  height: 200,
  scrollX: true,
  scrollY: true
})

// Add content
const content = new Container()
// Add many items to content...
scrollBox.addItem(content)

// Scroll programmatically
scrollBox.scrollTop()
scrollBox.scrollBottom()
scrollBox.scrollTo(0.5) // Scroll to 50%
```

#### ScrollBox Methods
- `addItem(item)` - Add scrollable content
- `removeItem(item)` - Remove content
- `scrollTo(progress)` - Scroll to position (0-1)
- `scrollTop()` - Scroll to top
- `scrollBottom()` - Scroll to bottom

### Select

Dropdown selection component.

```javascript
import { Select } from '@pixi/ui'

const select = new Select({
  closedBG: closedBackground,
  openBG: openBackground,
  textStyle: textStyle,
  items: [
    { id: 1, text: 'Option 1' },
    { id: 2, text: 'Option 2' },
    { id: 3, text: 'Option 3' }
  ]
})

select.onSelect.connect((item) => {
  console.log('Selected:', item.text)
})

// Control dropdown
select.open()
select.close()
select.toggle()
```

### RadioGroup

Radio button group for single selection.

```javascript
import { RadioGroup } from '@pixi/ui'

const radioGroup = new RadioGroup({
  selectedColor: 0x00ff00,
  unselectedColor: 0x666666,
  items: [
    { id: 'option1', text: 'Option 1' },
    { id: 'option2', text: 'Option 2' },
    { id: 'option3', text: 'Option 3' }
  ]
})

radioGroup.onChange.connect((selectedItem) => {
  console.log('Selected:', selectedItem.text)
})

// Set selection
radioGroup.selectItem('option2')
```

### Switcher

Toggle switch component.

```javascript
import { Switcher } from '@pixi/ui'

const switcher = new Switcher({
  onView: onStateSprite,
  offView: offStateSprite
})

switcher.onChange.connect((active) => {
  console.log('Switch is:', active ? 'ON' : 'OFF')
})

// Toggle programmatically
switcher.switch()
switcher.active = true
```

### MaskedFrame

Container with masking capabilities.

```javascript
import { MaskedFrame } from '@pixi/ui'

const maskedFrame = new MaskedFrame({
  target: contentContainer,
  mask: maskSprite,
  borderWidth: 2,
  borderColor: 0xff0000
})

// Control masking
maskedFrame.showBorder()
maskedFrame.hideBorder()
maskedFrame.applyMask()
```

## Event System

PixiJS UI uses a signal-based event system for component communication:

```javascript
// Connect to events
component.onPress.connect(callback)
component.onChange.connect(callback)

// Disconnect events
component.onPress.disconnect(callback)

// One-time events
component.onPress.once(callback)

// Check if connected
if (component.onPress.connected(callback)) {
  // Handler is connected
}
```

## Styling and Customization

### Using Graphics

```javascript
import { Graphics } from 'pixi.js'

// Create custom button background
const createButtonBG = (width, height, color) => {
  const bg = new Graphics()
  bg.beginFill(color)
  bg.drawRoundedRect(0, 0, width, height, 10)
  bg.endFill()
  return bg
}

const button = new FancyButton({
  defaultView: createButtonBG(120, 40, 0x3498db),
  hoverView: createButtonBG(120, 40, 0x2980b9),
  pressedView: createButtonBG(120, 40, 0x1f618d)
})
```

### Using Sprites

```javascript
import { Sprite, Texture } from 'pixi.js'

// Create button from textures
const button = new FancyButton({
  defaultView: new Sprite(Texture.from('button-normal.png')),
  hoverView: new Sprite(Texture.from('button-hover.png')),
  pressedView: new Sprite(Texture.from('button-pressed.png'))
})
```

### Custom Text Styles

```javascript
const textStyle = {
  fontFamily: 'Arial',
  fontSize: 16,
  fontWeight: 'bold',
  fill: 0xffffff,
  stroke: 0x000000,
  strokeThickness: 2,
  dropShadow: true,
  dropShadowColor: 0x000000,
  dropShadowBlur: 4,
  dropShadowDistance: 2
}

const input = new Input({
  textStyle: textStyle
})
```

## Integration with vibe-kraft

For the AI-powered PixiJS interactive designer system:

### Dynamic UI Generation
- Use component library for AI-generated interfaces
- Support real-time component property modification
- Enable visual component customization through AI

### Component Templates
- Create reusable component templates for common UI patterns
- Support component composition and nesting
- Enable theme-based styling systems

### Interactive Design Tools
- Provide visual component property editors
- Support drag-and-drop component arrangement
- Enable real-time preview of component changes

### React Integration
- Create React wrappers for PixiJS UI components
- Support declarative component definition
- Enable seamless integration with React PixiJS applications
