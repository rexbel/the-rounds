/** One directory transaction, independent of whether the world was started.
 * A nested résumé temporarily suspends the same directory, not the guide.
 * No entry-state or movement mutation is performed by this pure controller. */
export class DirectoryFlow{
 constructor(){this.phase='closed';this.suspended=false}
 get active(){return this.phase!=='closed'&&!this.suspended}
 get canGuide(){return this.phase==='world'&&this.active}
 open(playing){if(this.phase!=='closed')return false;this.phase=playing?'world':'entry';return true}
 suspend(){if(!this.active)return false;this.suspended=true;return true}
 resume(){if(!this.suspended||this.phase==='closed')return false;this.suspended=false;return true}
 fallback(){if(this.phase!=='closed')this.phase='entry'}
 close(){this.phase='closed';this.suspended=false}
}
