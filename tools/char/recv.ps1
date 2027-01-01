param($Dir,$Cnt=1)
$l=New-Object Net.HttpListener;$l.Prefixes.Add('http://127.0.0.1:8833/');$l.Start()
for($i=0;$i -lt $Cnt;$i++){$t=$l.BeginGetContext($null,$null);if(!$t.AsyncWaitHandle.WaitOne(200000)){'timeout';break};$c=$l.EndGetContext($t)
$n=$c.Request.QueryString['n'];$m=New-Object IO.MemoryStream;$c.Request.InputStream.CopyTo($m);if($n -match '^[a-z0-9_]+\.(json|webp|mp4|wav|png)$'){[IO.File]::WriteAllBytes("$Dir\$n",$m.ToArray());"$n $($m.Length)"}
$c.Response.Headers['Access-Control-Allow-Origin']='http://127.0.0.1:8831';$c.Response.StatusCode=200;$c.Response.Close()}
$l.Stop()