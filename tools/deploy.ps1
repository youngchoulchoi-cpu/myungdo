param([string]$Src,[string]$Base,[int]$Expect,[string]$MsgFile)
$ErrorActionPreference='Stop';[Net.ServicePointManager]::SecurityProtocol='Tls12';[Net.ServicePointManager]::DefaultConnectionLimit=8
$api='https://api.github.com/repos/youngchoulchoi-cpu/myungdo'
$ErrorActionPreference='Continue';$tok=(& $(if($env:GH_EXE){$env:GH_EXE}else{'gh'}) auth token -h github.com 2>$null);$ErrorActionPreference='Stop';if(-not $tok){'NO LOGIN';exit 7}
$hdr=@{Authorization="Bearer $tok";'User-Agent'='client';Accept='application/vnd.github+json'}
function Invoke-Gh($m,$p,$body){$a=@{Method=$m;Uri="$api/$p";Headers=$hdr;TimeoutSec=100};if($body){$a.Body=[Text.Encoding]::UTF8.GetBytes($body);$a.ContentType='application/json; charset=utf-8'};Invoke-RestMethod @a}
function Get-BlobHash($y){$x=[Security.Cryptography.SHA1]::Create();$z=[Text.Encoding]::ASCII.GetBytes("blob $($y.Length)`0");[void]$x.TransformBlock($z,0,$z.Length,$null,0);[void]$x.TransformFinalBlock($y,0,$y.Length);,$x.Hash}
$head=(Invoke-Gh GET 'git/ref/heads/main').object.sha;if($head -ne $Base){"STOP main moved to $head";exit 4}
$bt=(Invoke-Gh GET "git/commits/$Base").tree.sha;$tr=Invoke-Gh GET "git/trees/$($bt)?recursive=1";if($tr.truncated){'STOP truncated';exit 8}
$map=@{};foreach($e in $tr.tree){if($e.type -eq 'blob'){$map[$e.path]=$e.sha}}
$sha1=[Security.Cryptography.SHA1]::Create();$root=(Resolve-Path $Src).Path.TrimEnd('\')+'\';$todo=@()
foreach($f in Get-ChildItem $root -Recurse -File -Force){$p=$f.FullName.Substring($root.Length).Replace('\','/');$b=[IO.File]::ReadAllBytes($f.FullName);$g=([BitConverter]::ToString((Get-BlobHash $b)) -replace '-','').ToLower();if($map[$p] -cne $g){$todo+=[pscustomobject]@{p=$p;f=$f.FullName;g=$g;n=$b.Length}}}
"changed $($todo.Count)";if($todo.Count -ne $Expect){$todo|ForEach-Object{$_.p};"STOP expected $Expect";exit 6}
$pool=[RunspaceFactory]::CreateRunspacePool(1,4);$pool.Open()
$work={param($o,$api,$hdr)$ErrorActionPreference='Stop';for($i=0;$i -lt 3;$i++){try{$j='{"encoding":"base64","content":"'+[Convert]::ToBase64String([IO.File]::ReadAllBytes($o.f))+'"}';$x=Invoke-RestMethod -Method POST -Uri "$api/git/blobs" -Headers $hdr -Body $j -ContentType 'application/json' -TimeoutSec 100;return $x.sha}catch{$er=$_.Exception.Message;Start-Sleep 2}};"ERR $er"}
$run=foreach($o in ($todo|Sort-Object n -Descending)){$q=[PowerShell]::Create();$q.RunspacePool=$pool;[void]$q.AddScript($work).AddArgument($o).AddArgument($api).AddArgument($hdr);[pscustomobject]@{o=$o;q=$q;h=$q.BeginInvoke()}}
$bad=0;$items=@();foreach($w in $run){$x=$w.q.EndInvoke($w.h)[0];if($x -cne $w.o.g){"BAD $($w.o.p) $x";$bad++}else{$items+=@{path=$w.o.p;mode='100644';type='blob';sha=$w.o.g}}}
if($bad){"STOP $bad failed";exit 5};"blobs ok $($items.Count)"
$t=Invoke-Gh POST 'git/trees' (@{base_tree=$bt;tree=$items}|ConvertTo-Json -Depth 5 -Compress)
$msg=[IO.File]::ReadAllText($MsgFile).Trim()
$c=Invoke-Gh POST 'git/commits' (@{message=$msg;tree=$t.sha;parents=@($Base)}|ConvertTo-Json -Compress)
$z=Invoke-Gh PATCH 'git/refs/heads/main' (@{sha=$c.sha;force=$false}|ConvertTo-Json -Compress)
"DEPLOYED $($z.object.sha)"