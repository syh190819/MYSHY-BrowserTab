import { useEffect, useState } from 'react';
import type { MealPlan, Recipe, RecipeIngredient } from '../types';
import { getAll, putRecord, deleteRecord } from '../db/db';
import { markMealCooked, addToShoppingList } from '../utils/foodLinkage';
import { todayStr } from '../utils/helpers';
import Modal from '../components/Modal';
import EmptyState from '../components/EmptyState';

export default function RecipesPage() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [plans, setPlans] = useState<MealPlan[]>([]);
  const [tab, setTab] = useState<'recipes' | 'plans'>('recipes');

  const [showRecipeForm, setShowRecipeForm] = useState(false);
  const [recipeName, setRecipeName] = useState('');
  const [ingredients, setIngredients] = useState<RecipeIngredient[]>([
    { name: '', quantity: 1, unit: '份' },
  ]);
  const [steps, setSteps] = useState('');
  const [servings, setServings] = useState('1');

  const [planDate, setPlanDate] = useState(todayStr());
  const [planRecipeId, setPlanRecipeId] = useState<number | ''>('');

  const load = async () => {
    setRecipes(await getAll<Recipe>('recipes'));
    const all = await getAll<MealPlan>('meal_plans');
    setPlans([...all].sort((a, b) => (a.date < b.date ? -1 : 1)));
  };

  useEffect(() => {
    void load();
  }, []);

  const saveRecipe = async () => {
    if (!recipeName.trim()) return;
    const valid = ingredients.filter((i) => i.name.trim() && i.quantity > 0);
    if (valid.length === 0) {
      window.alert('请至少填写一种食材');
      return;
    }
    await putRecord<Recipe>('recipes', {
      name: recipeName.trim(),
      ingredients: valid.map((i) => ({ name: i.name.trim(), quantity: i.quantity, unit: i.unit })),
      steps: steps.trim(),
      servings: Number(servings) || 1,
      createdAt: new Date().toISOString(),
    });
    setShowRecipeForm(false);
    setRecipeName('');
    setIngredients([{ name: '', quantity: 1, unit: '份' }]);
    setSteps('');
    await load();
  };

  const removeRecipe = async (r: Recipe) => {
    await deleteRecord('recipes', r.id!);
    await load();
  };

  const addPlan = async () => {
    if (planRecipeId === '') return;
    await putRecord<MealPlan>('meal_plans', {
      date: planDate,
      recipeId: planRecipeId,
      status: 'planned',
      cookedAt: null,
    });
    await load();
  };

  const cook = async (plan: MealPlan) => {
    const deficits = await markMealCooked(plan);
    await load();
    if (
      deficits.length > 0 &&
      window.confirm(
        `库存不足：${deficits.map((d) => `${d.name} 缺 ${d.quantity}${d.unit}`).join('、')}。加入采购清单？`,
      )
    ) {
      await addToShoppingList(deficits);
      window.alert('缺口已加入采购清单');
    }
  };

  const removePlan = async (p: MealPlan) => {
    await deleteRecord('meal_plans', p.id!);
    await load();
  };

  const recipeNameOf = (id: number) => recipes.find((r) => r.id === id)?.name ?? '未知菜谱';
  const planDays = [...new Set(plans.map((p) => p.date))].sort();

  return (
    <div>
      <div className="page-head">
        <h2 className="page-title">计划菜谱</h2>
      </div>

      <div className="row" style={{ marginBottom: 12 }}>
        <button className={tab === 'recipes' ? 'btn small' : 'btn small secondary'} onClick={() => setTab('recipes')}>
          菜谱库
        </button>
        <button className={tab === 'plans' ? 'btn small' : 'btn small secondary'} onClick={() => setTab('plans')}>
          菜单安排
        </button>
      </div>

      {tab === 'recipes' && (
        <div className="card">
          <div className="row" style={{ justifyContent: 'space-between', marginBottom: 12 }}>
            <div className="card-title" style={{ margin: 0 }}>
              菜谱（{recipes.length}）
            </div>
            <button className="btn small" onClick={() => setShowRecipeForm(true)}>
              新建菜谱
            </button>
          </div>
          {recipes.length === 0 ? (
            <EmptyState text="还没有菜谱" />
          ) : (
            recipes.map((r) => (
              <div key={r.id} className="list-item" style={{ alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <strong>{r.name}</strong>
                  <div className="muted">
                    {r.ingredients.map((i) => `${i.name} ${i.quantity}${i.unit}`).join('、')}
                    {r.servings > 0 ? ` · ${r.servings} 人份` : ''}
                  </div>
                  {r.steps && <div style={{ whiteSpace: 'pre-wrap', marginTop: 4 }}>{r.steps}</div>}
                </div>
                <button className="btn small danger" onClick={() => void removeRecipe(r)}>
                  删除
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'plans' && (
        <div>
          <div className="card">
            <div className="card-title">安排菜单</div>
            <div className="row">
              <input
                className="input"
                style={{ width: 150 }}
                type="date"
                value={planDate}
                onChange={(e) => setPlanDate(e.target.value)}
              />
              <select
                className="select"
                style={{ flex: 1 }}
                value={planRecipeId}
                onChange={(e) => setPlanRecipeId(e.target.value ? Number(e.target.value) : '')}
              >
                <option value="">选择菜谱</option>
                {recipes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
              <button className="btn" onClick={() => void addPlan()}>
                添加
              </button>
            </div>
          </div>

          {planDays.length === 0 ? (
            <div className="card">
              <EmptyState text="还没有安排菜单" />
            </div>
          ) : (
            planDays.map((day) => (
              <div key={day} className="card">
                <div className="card-title">{day}</div>
                {plans
                  .filter((p) => p.date === day)
                  .map((p) => (
                    <div key={p.id} className="list-item">
                      <span style={{ flex: 1 }}>
                        {recipeNameOf(p.recipeId)}
                        {p.status === 'cooked' ? <span className="badge success" style={{ marginLeft: 8 }}>已做</span> : null}
                      </span>
                      {p.status === 'planned' && (
                        <button className="btn small" onClick={() => void cook(p)}>
                          标记已做
                        </button>
                      )}
                      <button className="btn small danger" onClick={() => void removePlan(p)}>
                        删除
                      </button>
                    </div>
                  ))}
              </div>
            ))
          )}
        </div>
      )}

      <Modal open={showRecipeForm} title="新建菜谱" onClose={() => setShowRecipeForm(false)}>
        <div className="field">
          <label>菜名</label>
          <input className="input" value={recipeName} onChange={(e) => setRecipeName(e.target.value)} />
        </div>
        <div className="field">
          <label>份量（人份）</label>
          <input className="input" type="number" min="1" value={servings} onChange={(e) => setServings(e.target.value)} />
        </div>
        <div className="field">
          <label>食材清单</label>
          {ingredients.map((ing, index) => (
            <div key={index} className="row" style={{ marginBottom: 6 }}>
              <input
                className="input"
                style={{ flex: 2 }}
                value={ing.name}
                onChange={(e) => {
                  const next = [...ingredients];
                  next[index] = { ...next[index], name: e.target.value };
                  setIngredients(next);
                }}
                placeholder="食材名"
              />
              <input
                className="input"
                style={{ flex: 1 }}
                type="number"
                min="0"
                step="0.1"
                value={ing.quantity}
                onChange={(e) => {
                  const next = [...ingredients];
                  next[index] = { ...next[index], quantity: Number(e.target.value) };
                  setIngredients(next);
                }}
              />
              <input
                className="input"
                style={{ flex: 1 }}
                value={ing.unit}
                onChange={(e) => {
                  const next = [...ingredients];
                  next[index] = { ...next[index], unit: e.target.value };
                  setIngredients(next);
                }}
                placeholder="单位"
              />
              <button
                className="btn small danger"
                onClick={() => setIngredients(ingredients.filter((_, i) => i !== index))}
              >
                删
              </button>
            </div>
          ))}
          <button
            className="btn small secondary"
            onClick={() => setIngredients([...ingredients, { name: '', quantity: 1, unit: '份' }])}
          >
            + 添加食材
          </button>
        </div>
        <div className="field">
          <label>做法步骤</label>
          <textarea className="textarea" rows={4} value={steps} onChange={(e) => setSteps(e.target.value)} />
        </div>
        <div className="row" style={{ justifyContent: 'flex-end' }}>
          <button className="btn" onClick={() => void saveRecipe()}>
            保存菜谱
          </button>
        </div>
      </Modal>
    </div>
  );
}
