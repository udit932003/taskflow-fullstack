import express from 'express';
import cors from 'cors';
import { PrismaClient, Kind } from '@prisma/client';
const app=express(), prisma=new PrismaClient();
app.use(cors()); app.use(express.json());
app.get('/api/health',(_req,res)=>res.json({ok:true}));
app.get('/api/transactions',async(req,res)=>{
 const kind=String(req.query.kind||'');
 const rows=await prisma.transaction.findMany({where:kind==='INCOME'||kind==='EXPENSE'?{kind:kind as Kind}:{},orderBy:{transactionDate:'desc'}});
 res.json(rows);
});
app.post('/api/transactions',async(req,res)=>{
 const {title,amount,kind,category,transactionDate}=req.body??{};
 const value=Number(amount);
 if(typeof title!=='string'||!title.trim()||!Number.isFinite(value)||value<=0||!['INCOME','EXPENSE'].includes(kind)||typeof category!=='string'||!category.trim())
 return res.status(400).json({message:'Enter a title, positive amount, valid type and category.'});
 const row=await prisma.transaction.create({data:{title:title.trim(),amount:value,kind,category:category.trim(),transactionDate:transactionDate?new Date(transactionDate):new Date()}});
 res.status(201).json(row);
});
app.delete('/api/transactions/:id',async(req,res)=>{
 const id=Number(req.params.id); if(!Number.isInteger(id))return res.status(400).json({message:'Invalid id'});
 try{await prisma.transaction.delete({where:{id}});res.status(204).end();}catch{res.status(404).json({message:'Transaction not found'});}
});
app.listen(Number(process.env.PORT||5002),()=>console.log('Expense Tracker API listening'));
