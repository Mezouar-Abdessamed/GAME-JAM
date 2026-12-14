export class CharacterController {
 constructor({x=180,y=300,speed=240,jump=650}={}){this.x=x;this.y=y;this.vx=0;this.vy=0;this.speed=speed;this.jumpPower=jump;this.grounded=true;this.facing=1;this.hp=99999;this.energy=100;}
 update(dt,input,groundY=520){this.vx=0;if(input.left)this.vx=-this.speed;if(input.right)this.vx=this.speed;if(this.vx)this.facing=Math.sign(this.vx);this.x+=this.vx*dt;if(input.jump&&this.grounded){this.vy=-this.jumpPower;this.grounded=false;}if(!this.grounded){this.vy+=1800*dt;this.y+=this.vy*dt;if(this.y>=groundY-220){this.y=groundY-220;this.vy=0;this.grounded=true;}}}
}
