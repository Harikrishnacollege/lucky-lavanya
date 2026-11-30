import {get} from '@vercel/blob';
import {NextRequest,NextResponse} from 'next/server';

export async function GET(request:NextRequest,{params}:{params:Promise<{path:string[]}>}){
  try{
    const pathname=(await params).path.join('/');
    const result=await get(pathname,{access:'private',ifNoneMatch:request.headers.get('if-none-match')??undefined});
    if(!result)return new NextResponse('Not found',{status:404});
    if(result.statusCode===304)return new NextResponse(null,{status:304,headers:{ETag:result.blob.etag,'Cache-Control':'private, no-cache'}});
    return new NextResponse(result.stream,{headers:{'Content-Type':result.blob.contentType,'X-Content-Type-Options':'nosniff',ETag:result.blob.etag,'Cache-Control':'private, no-cache'}});
  }catch{return new NextResponse('Could not load image',{status:404})}
}
