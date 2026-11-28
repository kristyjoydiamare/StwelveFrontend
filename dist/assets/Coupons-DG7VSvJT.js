import{i as e,n as t,t as n}from"./jsx-runtime-DyZJNswf.js";import{t as r}from"./api-E-xUz1Hl.js";var i=e(t(),1),a=n();function o(){let[e,t]=(0,i.useState)([]),[n,o]=(0,i.useState)(!0),[s,c]=(0,i.useState)(!1),[l,u]=(0,i.useState)(``),[d,f]=(0,i.useState)(`All`),[p,m]=(0,i.useState)(!1),[h,g]=(0,i.useState)(null),[_,v]=(0,i.useState)(``),[y,b]=(0,i.useState)(``),x={code:``,description:``,discountType:`Percentage`,discountValue:``,minimumOrderAmount:0,maximumDiscount:``,usageLimit:``,startDate:new Date().toISOString().split(`T`)[0],expiryDate:``,isActive:!0},[S,C]=(0,i.useState)(x),w=()=>localStorage.getItem(`token`),T=async(e,t={})=>{let n=await fetch(`${r}${e}`,{...t,headers:{"Content-Type":`application/json`,Authorization:`Bearer ${w()}`,...t.headers}}),i=await n.json();if(!n.ok||!i.success)throw Error(i.message||`Something went wrong.`);return i},E=async()=>{try{o(!0),b(``);let e=await T(`/coupons`);t(e.coupons||[])}catch(e){b(e.message||`Unable to load coupons.`)}finally{o(!1)}};(0,i.useEffect)(()=>{E()},[]);let D=e=>{let{name:t,value:n,type:r,checked:i}=e.target;C(e=>({...e,[t]:r===`checkbox`?i:n}))},O=()=>{g(null),C(x),b(``),m(!0)},k=e=>{g(e),C({code:e.code||``,description:e.description||``,discountType:e.discountType||`Percentage`,discountValue:e.discountValue??``,minimumOrderAmount:e.minimumOrderAmount??0,maximumDiscount:e.maximumDiscount??``,usageLimit:e.usageLimit??``,startDate:e.startDate?new Date(e.startDate).toLocaleDateString(`en-CA`):``,expiryDate:e.expiryDate?new Date(e.expiryDate).toLocaleDateString(`en-CA`):``,isActive:e.isActive??!0}),b(``),m(!0)},A=async e=>{e.preventDefault();try{c(!0),b(``),v(``);let e={code:S.code.trim().toUpperCase(),description:S.description,discountType:S.discountType,discountValue:Number(S.discountValue),minimumOrderAmount:Number(S.minimumOrderAmount),maximumDiscount:S.maximumDiscount===``?null:Number(S.maximumDiscount),usageLimit:S.usageLimit===``?null:Number(S.usageLimit),startDate:S.startDate,expiryDate:S.expiryDate||null,isActive:S.isActive},t=h?`/coupons/${h._id}`:`/coupons`,n=await T(t,{method:h?`PUT`:`POST`,body:JSON.stringify(e)});v(n.message||`Coupon saved successfully.`),m(!1),await E()}catch(e){b(e.message||`Unable to save coupon.`)}finally{c(!1)}},j=async e=>{if(window.confirm(`Are you sure you want to delete coupon "${e.code}"?`))try{b(``),v(``);let t=await T(`/coupons/${e._id}`,{method:`DELETE`});v(t.message||`Coupon deleted successfully.`),await E()}catch(e){b(e.message||`Unable to delete coupon.`)}},M=e.filter(e=>{let t=e.code.toLowerCase().includes(l.toLowerCase())||(e.description||``).toLowerCase().includes(l.toLowerCase()),n=d===`All`||d===`Active`&&e.isActive||d===`Inactive`&&!e.isActive;return t&&n}),N=e=>`₱${Number(e||0).toLocaleString(`en-PH`,{minimumFractionDigits:2,maximumFractionDigits:2})}`,P=e=>e?new Date(e).toLocaleDateString(`en-PH`):`No expiration`,F=e=>e.isActive?e.expiryDate&&new Date(e.expiryDate)<new Date?`Expired`:e.usageLimit!==null&&e.usageLimit!==void 0&&e.usageCount>=e.usageLimit?`Limit Reached`:`Active`:`Inactive`;return(0,a.jsxs)(`div`,{className:`coupons-page`,children:[(0,a.jsx)(`style`,{children:`
                .coupons-page {
                    min-height: 100vh;
                    width: 100%;
                    padding: 32px;
                    background: #08070d;
                    color: #ffffff;
                    font-family: "Inter", "Segoe UI", Arial, sans-serif;
                    box-sizing: border-box;
                }

                .coupons-page * {
                    box-sizing: border-box;
                }

                .coupons-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 20px;
                    margin-bottom: 28px;
                    flex-wrap: wrap;
                }

                .coupons-header h1 {
                    font-size: 28px;
                    margin: 0 0 8px;
                    font-weight: 800;
                    color: #ffffff;
                }

                .coupons-header p {
                    color: #b8a9c5;
                    margin: 0;
                    font-size: 14px;
                }

                .coupon-primary-btn {
                    background: linear-gradient(110deg, #873cff, #bd48ef, #ed69ca);
                    color: #ffffff;
                    border: none;
                    padding: 13px 20px;
                    border-radius: 9px;
                    font-weight: 700;
                    cursor: pointer;
                    transition: 0.2s ease;
                    box-shadow: 0 5px 18px rgba(168, 85, 247, 0.2);
                }

                .coupon-primary-btn:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 7px 22px rgba(168, 85, 247, 0.35);
                }

                .coupon-primary-btn:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                    transform: none;
                }

                .coupon-stats {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 18px;
                    margin-bottom: 25px;
                }

                .coupon-stat {
                    background: #100d18;
                    border: 1px solid #453052;
                    border-radius: 13px;
                    padding: 22px;
                    transition: 0.2s ease;
                }

                .coupon-stat:hover {
                    border-color: #a855f7;
                    transform: translateY(-2px);
                }

                .coupon-stat span {
                    color: #b8a9c5;
                    font-size: 13px;
                }

                .coupon-stat h2 {
                    color: #ffffff;
                    font-size: 27px;
                    margin: 12px 0 0;
                    font-weight: 800;
                }

                .coupon-toolbar {
                    display: flex;
                    gap: 12px;
                    margin-bottom: 18px;
                    flex-wrap: wrap;
                }

                .coupon-toolbar input,
                .coupon-toolbar select {
                    background: #181321;
                    color: #ffffff;
                    border: 1px solid #453052;
                    border-radius: 8px;
                    padding: 12px 14px;
                    font-size: 14px;
                    outline: none;
                }

                .coupon-toolbar input {
                    flex: 1;
                    min-width: 200px;
                }

                .coupon-toolbar input::placeholder {
                    color: #8f819c;
                }

                .coupon-toolbar input:focus,
                .coupon-toolbar select:focus {
                    border-color: #a855f7;
                    box-shadow: 0 0 0 2px rgba(168, 85, 247, 0.12);
                }

                .coupon-toolbar select option,
                .coupon-form-group select option {
                    background: #181321;
                    color: #ffffff;
                }

                .coupon-table-wrap {
                    background: #100d18;
                    border: 1px solid #453052;
                    border-radius: 13px;
                    overflow-x: auto;
                }

                .coupon-table {
                    width: 100%;
                    border-collapse: collapse;
                    min-width: 850px;
                }

                .coupon-table th,
                .coupon-table td {
                    padding: 17px 18px;
                    text-align: left;
                    border-bottom: 1px solid #292033;
                    font-size: 13px;
                    color: #e8e0ef;
                }

                .coupon-table th {
                    color: #b8a9c5;
                    background: #181321;
                    font-size: 11px;
                    text-transform: uppercase;
                    letter-spacing: .6px;
                }

                .coupon-table tbody tr {
                    transition: background 0.2s ease;
                }

                .coupon-table tbody tr:hover {
                    background: #181321;
                }

                .coupon-table tbody tr:last-child td {
                    border-bottom: none;
                }

                .coupon-code {
                    color: #d8b4fe;
                    font-weight: 800;
                    letter-spacing: 1px;
                }

                .coupon-description {
                    color: #a99ab5;
                    margin-top: 5px;
                    max-width: 180px;
                }

                .coupon-status {
                    display: inline-block;
                    padding: 6px 10px;
                    border-radius: 20px;
                    font-size: 11px;
                    font-weight: 700;
                    background: #292033;
                    color: #d8c5e8;
                    white-space: nowrap;
                }

                .coupon-status.active {
                    background: rgba(34, 211, 238, 0.13);
                    color: #67e8f9;
                    border: 1px solid rgba(34, 211, 238, 0.25);
                }

                .coupon-status.expired,
                .coupon-status.inactive,
                .coupon-status.limit-reached {
                    background: rgba(239, 68, 68, 0.12);
                    color: #fca5a5;
                    border: 1px solid rgba(239, 68, 68, 0.22);
                }

                .coupon-actions {
                    display: flex;
                    gap: 8px;
                }

                .coupon-action-btn {
                    border: 1px solid #453052;
                    background: #181321;
                    color: #d8c5e8;
                    border-radius: 7px;
                    padding: 8px 11px;
                    cursor: pointer;
                    font-size: 12px;
                    font-weight: 700;
                    transition: 0.2s ease;
                }

                .coupon-action-btn:hover {
                    background: #292033;
                    border-color: #a855f7;
                    color: #ffffff;
                }

                .coupon-action-btn.delete {
                    color: #fca5a5;
                    border-color: rgba(239, 68, 68, 0.25);
                }

                .coupon-action-btn.delete:hover {
                    background: rgba(239, 68, 68, 0.13);
                    border-color: #ef4444;
                }

                .coupon-empty {
                    text-align: center !important;
                    padding: 45px 20px !important;
                    color: #a99ab5 !important;
                }

                .coupon-alert {
                    padding: 13px 16px;
                    border-radius: 9px;
                    margin-bottom: 18px;
                    font-size: 13px;
                }

                .coupon-alert.success {
                    background: rgba(34, 211, 238, 0.1);
                    color: #67e8f9;
                    border: 1px solid rgba(34, 211, 238, 0.25);
                }

                .coupon-alert.error {
                    background: rgba(239, 68, 68, 0.1);
                    color: #fca5a5;
                    border: 1px solid rgba(239, 68, 68, 0.25);
                }

                .coupon-modal-overlay {
                    position: fixed;
                    inset: 0;
                    z-index: 1000;
                    background: rgba(0, 0, 0, 0.78);
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    padding: 20px;
                    overflow-y: auto;
                    backdrop-filter: blur(5px);
                }

                .coupon-modal {
                    background: #100d18;
                    color: #ffffff;
                    border: 1px solid #453052;
                    width: 100%;
                    max-width: 650px;
                    max-height: 90vh;
                    overflow-y: auto;
                    border-radius: 15px;
                    padding: 28px;
                    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
                }

                .coupon-modal-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 24px;
                }

                .coupon-modal-header h2 {
                    margin: 0;
                    font-size: 22px;
                    color: #ffffff;
                }

                .coupon-close {
                    background: #181321;
                    border: 1px solid #453052;
                    color: #ffffff;
                    width: 35px;
                    height: 35px;
                    border-radius: 8px;
                    font-size: 23px;
                    cursor: pointer;
                }

                .coupon-close:hover {
                    background: #292033;
                    border-color: #a855f7;
                }

                .coupon-form-grid {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 17px;
                }

                .coupon-form-group {
                    display: flex;
                    flex-direction: column;
                    gap: 7px;
                }

                .coupon-form-group.full {
                    grid-column: 1 / -1;
                }

                .coupon-form-group label {
                    font-size: 12px;
                    font-weight: 700;
                    color: #d8c5e8;
                }

                .coupon-form-group input,
                .coupon-form-group select,
                .coupon-form-group textarea {
                    width: 100%;
                    box-sizing: border-box;
                    background: #181321;
                    color: #ffffff;
                    border: 1px solid #453052;
                    border-radius: 8px;
                    padding: 11px;
                    font-size: 13px;
                    outline: none;
                    font-family: inherit;
                }

                .coupon-form-group input::placeholder,
                .coupon-form-group textarea::placeholder {
                    color: #8f819c;
                }

                .coupon-form-group input:focus,
                .coupon-form-group select:focus,
                .coupon-form-group textarea:focus {
                    border-color: #a855f7;
                    box-shadow: 0 0 0 2px rgba(168, 85, 247, 0.12);
                }

                .coupon-form-group input[type="date"] {
                    color-scheme: dark;
                }

                .coupon-checkbox {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    margin-top: 20px;
                    font-size: 13px;
                    color: #d8c5e8;
                    cursor: pointer;
                }

                .coupon-checkbox input {
                    accent-color: #a855f7;
                    width: 16px;
                    height: 16px;
                    cursor: pointer;
                }

                .coupon-modal-actions {
                    display: flex;
                    justify-content: flex-end;
                    gap: 10px;
                    margin-top: 25px;
                }

                .coupon-secondary-btn {
                    background: #181321;
                    color: #d8c5e8;
                    border: 1px solid #453052;
                    padding: 12px 18px;
                    border-radius: 8px;
                    cursor: pointer;
                    font-weight: 700;
                }

                .coupon-secondary-btn:hover {
                    background: #292033;
                    border-color: #a855f7;
                    color: #ffffff;
                }

                @media (max-width: 700px) {
                    .coupons-page {
                        padding: 18px;
                    }

                    .coupons-header h1 {
                        font-size: 23px;
                    }

                    .coupon-stats {
                        grid-template-columns: 1fr;
                    }

                    .coupon-form-grid {
                        grid-template-columns: 1fr;
                    }

                    .coupon-form-group.full {
                        grid-column: auto;
                    }

                    .coupon-modal {
                        padding: 20px;
                    }
                }

                @media (max-width: 480px) {
                    .coupons-page {
                        padding: 14px;
                    }

                    .coupons-header {
                        align-items: flex-start;
                    }

                    .coupon-primary-btn {
                        width: 100%;
                    }

                    .coupon-modal-actions {
                        flex-direction: column-reverse;
                    }

                    .coupon-modal-actions button {
                        width: 100%;
                    }
                }
            `}),(0,a.jsxs)(`div`,{className:`coupons-header`,children:[(0,a.jsxs)(`div`,{children:[(0,a.jsx)(`h1`,{children:`Coupon Management`}),(0,a.jsx)(`p`,{children:`Create and manage promotional discounts for your customers.`})]}),(0,a.jsx)(`button`,{className:`coupon-primary-btn`,onClick:O,children:`+ Create Coupon`})]}),_&&(0,a.jsx)(`div`,{className:`coupon-alert success`,children:_}),y&&!p&&(0,a.jsx)(`div`,{className:`coupon-alert error`,children:y}),(0,a.jsxs)(`div`,{className:`coupon-stats`,children:[(0,a.jsxs)(`div`,{className:`coupon-stat`,children:[(0,a.jsx)(`span`,{children:`Total Coupons`}),(0,a.jsx)(`h2`,{children:e.length})]}),(0,a.jsxs)(`div`,{className:`coupon-stat`,children:[(0,a.jsx)(`span`,{children:`Active Coupons`}),(0,a.jsx)(`h2`,{children:e.filter(e=>F(e)===`Active`).length})]}),(0,a.jsxs)(`div`,{className:`coupon-stat`,children:[(0,a.jsx)(`span`,{children:`Total Uses`}),(0,a.jsx)(`h2`,{children:e.reduce((e,t)=>e+(t.usageCount||0),0)})]})]}),(0,a.jsxs)(`div`,{className:`coupon-toolbar`,children:[(0,a.jsx)(`input`,{type:`text`,placeholder:`Search coupon code or description...`,value:l,onChange:e=>u(e.target.value)}),(0,a.jsxs)(`select`,{value:d,onChange:e=>f(e.target.value),children:[(0,a.jsx)(`option`,{value:`All`,children:`All Coupons`}),(0,a.jsx)(`option`,{value:`Active`,children:`Active`}),(0,a.jsx)(`option`,{value:`Inactive`,children:`Inactive`})]})]}),(0,a.jsx)(`div`,{className:`coupon-table-wrap`,children:(0,a.jsxs)(`table`,{className:`coupon-table`,children:[(0,a.jsx)(`thead`,{children:(0,a.jsxs)(`tr`,{children:[(0,a.jsx)(`th`,{children:`Coupon`}),(0,a.jsx)(`th`,{children:`Discount`}),(0,a.jsx)(`th`,{children:`Minimum Order`}),(0,a.jsx)(`th`,{children:`Usage`}),(0,a.jsx)(`th`,{children:`Expiration`}),(0,a.jsx)(`th`,{children:`Status`}),(0,a.jsx)(`th`,{children:`Actions`})]})}),(0,a.jsx)(`tbody`,{children:n?(0,a.jsx)(`tr`,{children:(0,a.jsx)(`td`,{colSpan:`7`,className:`coupon-empty`,children:`Loading coupons...`})}):M.length===0?(0,a.jsx)(`tr`,{children:(0,a.jsx)(`td`,{colSpan:`7`,className:`coupon-empty`,children:`No coupons found.`})}):M.map(e=>{let t=F(e);return(0,a.jsxs)(`tr`,{children:[(0,a.jsxs)(`td`,{children:[(0,a.jsx)(`div`,{className:`coupon-code`,children:e.code}),(0,a.jsx)(`div`,{className:`coupon-description`,children:e.description||`No description`})]}),(0,a.jsx)(`td`,{children:e.discountType===`Percentage`?`${e.discountValue}%`:N(e.discountValue)}),(0,a.jsx)(`td`,{children:N(e.minimumOrderAmount)}),(0,a.jsxs)(`td`,{children:[e.usageCount||0,` /`,` `,e.usageLimit??`Unlimited`]}),(0,a.jsx)(`td`,{children:P(e.expiryDate)}),(0,a.jsx)(`td`,{children:(0,a.jsx)(`span`,{className:`coupon-status ${t.toLowerCase().replace(` `,`-`)}`,children:t})}),(0,a.jsx)(`td`,{children:(0,a.jsxs)(`div`,{className:`coupon-actions`,children:[(0,a.jsx)(`button`,{className:`coupon-action-btn`,onClick:()=>k(e),children:`Edit`}),(0,a.jsx)(`button`,{className:`coupon-action-btn delete`,onClick:()=>j(e),children:`Delete`})]})})]},e._id)})})]})}),p&&(0,a.jsx)(`div`,{className:`coupon-modal-overlay`,onClick:e=>{e.target===e.currentTarget&&m(!1)},children:(0,a.jsxs)(`div`,{className:`coupon-modal`,children:[(0,a.jsxs)(`div`,{className:`coupon-modal-header`,children:[(0,a.jsx)(`h2`,{children:h?`Edit Coupon`:`Create Coupon`}),(0,a.jsx)(`button`,{className:`coupon-close`,onClick:()=>m(!1),children:`×`})]}),y&&(0,a.jsx)(`div`,{className:`coupon-alert error`,children:y}),(0,a.jsxs)(`form`,{onSubmit:A,children:[(0,a.jsxs)(`div`,{className:`coupon-form-grid`,children:[(0,a.jsxs)(`div`,{className:`coupon-form-group`,children:[(0,a.jsx)(`label`,{children:`Coupon Code *`}),(0,a.jsx)(`input`,{name:`code`,value:S.code,onChange:D,placeholder:`e.g. STWELVE20`,required:!0})]}),(0,a.jsxs)(`div`,{className:`coupon-form-group`,children:[(0,a.jsx)(`label`,{children:`Discount Type *`}),(0,a.jsxs)(`select`,{name:`discountType`,value:S.discountType,onChange:D,required:!0,children:[(0,a.jsx)(`option`,{value:`Percentage`,children:`Percentage`}),(0,a.jsx)(`option`,{value:`Fixed`,children:`Fixed Amount`})]})]}),(0,a.jsxs)(`div`,{className:`coupon-form-group`,children:[(0,a.jsx)(`label`,{children:`Discount Value *`}),(0,a.jsx)(`input`,{type:`number`,name:`discountValue`,value:S.discountValue,onChange:D,min:`0.01`,step:`0.01`,required:!0})]}),(0,a.jsxs)(`div`,{className:`coupon-form-group`,children:[(0,a.jsx)(`label`,{children:`Minimum Order Amount`}),(0,a.jsx)(`input`,{type:`number`,name:`minimumOrderAmount`,value:S.minimumOrderAmount,onChange:D,min:`0`})]}),S.discountType===`Percentage`&&(0,a.jsxs)(`div`,{className:`coupon-form-group`,children:[(0,a.jsx)(`label`,{children:`Maximum Discount (Optional)`}),(0,a.jsx)(`input`,{type:`number`,name:`maximumDiscount`,value:S.maximumDiscount,onChange:D,min:`0`,placeholder:`No maximum`})]}),(0,a.jsxs)(`div`,{className:`coupon-form-group`,children:[(0,a.jsx)(`label`,{children:`Usage Limit (Optional)`}),(0,a.jsx)(`input`,{type:`number`,name:`usageLimit`,value:S.usageLimit,onChange:D,min:`1`,placeholder:`Unlimited`})]}),(0,a.jsxs)(`div`,{className:`coupon-form-group`,children:[(0,a.jsx)(`label`,{children:`Start Date`}),(0,a.jsx)(`input`,{type:`date`,name:`startDate`,value:S.startDate,onChange:D})]}),(0,a.jsxs)(`div`,{className:`coupon-form-group`,children:[(0,a.jsx)(`label`,{children:`Expiration Date (Optional)`}),(0,a.jsx)(`input`,{type:`date`,name:`expiryDate`,value:S.expiryDate,onChange:D})]}),(0,a.jsxs)(`div`,{className:`coupon-form-group full`,children:[(0,a.jsx)(`label`,{children:`Description`}),(0,a.jsx)(`textarea`,{name:`description`,value:S.description,onChange:D,rows:`3`,placeholder:`Describe this promotion...`})]})]}),(0,a.jsxs)(`label`,{className:`coupon-checkbox`,children:[(0,a.jsx)(`input`,{type:`checkbox`,name:`isActive`,checked:S.isActive,onChange:D}),`Coupon is active`]}),(0,a.jsxs)(`div`,{className:`coupon-modal-actions`,children:[(0,a.jsx)(`button`,{type:`button`,className:`coupon-secondary-btn`,onClick:()=>m(!1),children:`Cancel`}),(0,a.jsx)(`button`,{type:`submit`,className:`coupon-primary-btn`,disabled:s,children:s?`Saving...`:h?`Update Coupon`:`Create Coupon`})]})]})]})})]})}export{o as default};