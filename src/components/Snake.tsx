import { useEffect, useRef, useState, type KeyboardEvent, type TouchEvent } from 'react';

type Props = { onWin?: () => void };
type Point = [number,number];
const SIZE=16;

export default function Snake({onWin}:Props) {
  const canvas=useRef<HTMLCanvasElement>(null);
  const direction=useRef<Point>([1,0]);
  const snake=useRef<Point[]>([[5,8],[4,8],[3,8]]);
  const food=useRef<Point>([10,8]);
  const touch=useRef<Point|null>(null);
  const [score,setScore]=useState(0);
  const [running,setRunning]=useState(true);

  const onKeyDown=(event:KeyboardEvent<HTMLCanvasElement>)=>{
    const map:Record<string,Point>={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]};
    const next=map[event.key];
    if(next&&next[0]!==-direction.current[0]&&next[1]!==-direction.current[1]){direction.current=next;event.preventDefault();}
    if(event.key===' '){setRunning((value)=>!value);event.preventDefault();}
  };
  const onTouchEnd=(event:TouchEvent<HTMLCanvasElement>)=>{
    const start=touch.current;
    if(!start)return;
    const end=event.changedTouches[0];
    if(!end)return;
    const dx=end.clientX-start[0],dy=end.clientY-start[1];
    if(Math.abs(dx)>Math.abs(dy))direction.current=[Math.sign(dx)||1,0];
    else direction.current=[0,Math.sign(dy)||1];
    touch.current=null;
  };

  useEffect(()=>{
    if(!running)return undefined;
    const timer=window.setInterval(()=>{
      const [dx,dy]=direction.current;
      const head:Point=[snake.current[0]![0]+dx,snake.current[0]![1]+dy];
      if(head[0]<0||head[1]<0||head[0]>=SIZE||head[1]>=SIZE||snake.current.some(([x,y])=>x===head[0]&&y===head[1])){
        snake.current=[[5,8],[4,8],[3,8]];direction.current=[1,0];setScore(0);
      }else{
        snake.current=[head,...snake.current];
        if(head[0]===food.current[0]&&head[1]===food.current[1]){
          setScore(value=>{const next=value+1;if(next>=10)onWin?.();return next;});
          food.current=[Math.floor(Math.random()*SIZE),Math.floor(Math.random()*SIZE)];
        }else snake.current.pop();
      }
      const context=canvas.current?.getContext('2d');
      if(!context)return;
      context.clearRect(0,0,256,256);context.fillStyle='#F3D36B';context.fillRect(food.current[0]*16,food.current[1]*16,14,14);context.fillStyle='#2A4BE0';snake.current.forEach(([x,y])=>context.fillRect(x*16,y*16,14,14));
    },150);
    return()=>window.clearInterval(timer);
  },[running,onWin]);

  return <div className="snake-game"><canvas ref={canvas} width={256} height={256} tabIndex={0} aria-label="Snake board. Focus this board and use arrow keys or WASD." onKeyDown={onKeyDown} onTouchStart={(event)=>{const point=event.touches[0];if(point)touch.current=[point.clientX,point.clientY];}} onTouchEnd={onTouchEnd}/><div><span>SCORE / {String(score).padStart(2,'0')} / 10</span><button type="button" onClick={()=>setRunning(value=>!value)}>{running?'PAUSE':'RESUME'}</button></div><p>FOCUS THE BOARD · ARROWS OR WASD · SPACE TO PAUSE</p></div>;
}
