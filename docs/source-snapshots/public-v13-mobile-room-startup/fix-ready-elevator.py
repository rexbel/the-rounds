#!/usr/bin/env python3
"""Correction to v1 cancellation integration: cancel alternate room first."""
from pathlib import Path
import sys
p=Path(sys.argv[1])/'main.js';s=p.read_text()
a="function useFloorElevator(id){if(floorStatus(id)==='loading')return;"
b="function useFloorElevator(id){cancelAbandonedRooms(id);if(floorStatus(id)==='loading')return;"
c="cancelAbandonedRooms(id);const generation=deferredFloors.get(id)?.generation;"
d="const generation=deferredFloors.get(id)?.generation;"
assert s.count(a)==s.count(c)==1
s=s.replace(a,b,1).replace(c,d,1)
assert s.count(b)==1
p.write_text(s)
