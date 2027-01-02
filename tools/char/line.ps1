param([string]$Dir='mm',[int]$Cnt=7,[int]$Wait=900,[int]$Port=8834)
# tools/char/line.js receiver (port 8834): saves what the game page posts into $Dir
$Dir=(Resolve-Path $Dir).Path
$l=New-Object Net.HttpListener;$l.Prefixes.Add("http://127.0.0.1:$Port/");$l.Start()
try{for($i=0;$i -lt $Cnt;$i++){$t=$l.BeginGetContext($null,$null);if(!$t.AsyncWaitHandle.WaitOne($Wait*1000)){'timeout';break};$c=$l.EndGetContext($t)
$n=$c.Request.QueryString['n'];$o=$c.Request.Headers['Origin'];$ok=$o -match '^http://127\.0\.0\.1:\d+$';$m=New-Object IO.MemoryStream;$c.Request.InputStream.CopyTo($m)
if($ok -and $n -match '^[a-z0-9_]+\.(json|webp|png|jpg)$'){[IO.File]::WriteAllBytes("$Dir\$n",$m.ToArray());"$n $($m.Length)"}
if($ok){$c.Response.Headers['Access-Control-Allow-Origin']=$o};$c.Response.StatusCode=200;$c.Response.Close()}}finally{$l.Stop()}
