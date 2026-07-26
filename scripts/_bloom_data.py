"""
Compact Bloom data for all 124 topics.
Each entry: (shortAnswer_prompt, sample_answer, [(crit_concept,keywords,weight),...],
             analyze_prompt, optA_label, optA_content, optB_label, optB_content,
             dimensions, [findings,...], analyze_explanation,
             evaluate_prompt, candA_label, candA_content, candB_label, candB_content,
             eval_criteria, correct_cand, [(just_concept,keywords,weight),...], eval_explanation)
"""

# Helpers used by the generator
def sa_q(id_, prompt, sample, crits, tags, minw=20):
    return {"id":id_,"type":"shortAnswer","prompt":prompt,"sampleAnswer":sample,
            "criteria":[{"id":f"c{i+1}","concept":c[0],"keywords":c[1],"weight":c[2]} for i,c in enumerate(crits)],
            "minWords":minw,"explanation":sample,"tags":tags}

def cc(id_, prompt, mode, oA, oB, dims, findings, expl, tags):
    item = {"id":id_,"prompt":prompt,"mode":mode,"optionA":oA,
            "dimensions":dims,"expectedFindings":findings,"explanation":expl,"tags":tags}
    if oB: item["optionB"] = oB
    return item

def sj(id_, prompt, cands, criteria, correct, just_crits, expl, tags):
    return {"id":id_,"prompt":prompt,
            "candidates":[{"id":c[0],"label":c[1],"content":c[2]} for c in cands],
            "criteria":criteria,"correctChoiceId":correct,"requiresJustification":True,
            "justificationCriteria":[{"id":f"jc{i+1}","concept":jc[0],"keywords":jc[1],"weight":jc[2]} for i,jc in enumerate(just_crits)],
            "explanation":expl,"tags":tags}

# ─────────────────────────────────────────────────────────────────────────────
# DATA: topic_id -> (shortAnswer_obj, analyze_obj, evaluate_obj)
# ─────────────────────────────────────────────────────────────────────────────
DATA = {}
