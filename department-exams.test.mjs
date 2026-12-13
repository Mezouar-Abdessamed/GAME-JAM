import test from "node:test";
import assert from "node:assert/strict";
import {exams,grade} from "./department-exams.js";

for(const [name,exam] of Object.entries(exams)){
  test(name+" grades only the complete correct answer",()=>{
    assert.equal(grade(exam,[]),false);
    if(exam.single){
      for(const [id,word] of exam.choices.entries()){
        assert.equal(grade(exam,[id]),word==="goes");
      }
      assert.equal(grade(exam,[0,1]),false);
    }else{
      assert.equal(grade(exam,[0,1]),false);
      for(const a of [0,1,2])for(const b of [0,1,2])for(const c of [0,1,2]){
        assert.equal(grade(exam,[a,b,c]),a===0&&b===1&&c===2);
      }
    }
  });
}
